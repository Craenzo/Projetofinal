require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const passport = require('passport');
const DiscordStrategy = require('passport-discord').Strategy;
const path = require('path');
const axios = require('axios'); // API do Discord
const User = require('./src/models/User');

const app = express();

// --- CONFIGURAÇÕES DE CREDENCIAIS ---
const MONGO_URI = process.env.MONGO_URI;
const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const DISCORD_GUILD_ID = process.env.DISCORD_GUILD_ID;

mongoose.connect(MONGO_URI)
    .then(() => console.log('🍃 [DATABASE] Conectado'))
    .catch(err => console.error('❌ [DATABASE] Erro:', err));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src', 'views'));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: 'subject217_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

passport.use(new DiscordStrategy({
    clientID: DISCORD_CLIENT_ID,
    clientSecret: DISCORD_CLIENT_SECRET,
    callbackURL: 'http://localhost:3000/auth/discord/callback',
    scope: ['identify', 'email', 'guilds.join'] 
}, async (accessToken, refreshToken, profile, done) => {
    try {
        let user = await User.findOne({ discordId: profile.id });

        if (!user) {
            user = new User({
                discordId: profile.id,
                nome: profile.username,
                email: profile.email,
                avatar: `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png`
            });
            await user.save();
        }
        
        
        user.accessToken = accessToken;
        return done(null, user);
    } catch (err) {
        return done(err, null);
    }
}));

app.get('/', (req, res) => {
    res.render('index', { user: req.user || null });
});

app.get('/download', (req, res) => {
    res.render('download', { user: req.user || null });
});

app.get('/auth/discord', passport.authenticate('discord'));

app.get('/auth/discord/callback', passport.authenticate('discord', {
    failureRedirect: '/'
}), async (req, res) => {
    try {
        await axios.put(
            `https://discord.com/api/guilds/${DISCORD_GUILD_ID}/members/${req.user.discordId}`,
            { access_token: req.user.accessToken },
            {
                headers: {
                    Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        console.log(`✅ Agente ${req.user.nome} inserido no servidor.`);
    } catch (error) {
        console.error("❌ Erro Guild Join:", error.response ? error.response.data : error.message);
    }

    res.redirect('/');
});

app.get('/logout', (req, res) => {
    req.logout(() => res.redirect('/'));
});

const PORT = 3000;
app.listen(PORT, () => console.log(`--- MODO AGENTE ATIVADO (Porta ${PORT}) ---`));