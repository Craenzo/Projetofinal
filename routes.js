const express = require('express');
const route = express.Router();
const passport = require('passport');

const homeController = require('./src/controllers/homeControle');
const downloadController = require('./src/controllers/downloadControle');

// inica e a tela de baixar
route.get('/', homeController.index);
route.get('/download', downloadController.index);

// autenticação Discord
route.get('/auth/discord', passport.authenticate('discord'));
route.get('/auth/discord/callback', passport.authenticate('discord', {
    failureRedirect: '/'
}), (req, res) => {
    res.redirect('/');
});

route.get('/logout', (req, res) => {
    req.logout(() => res.redirect('/'));
});

module.exports = route;