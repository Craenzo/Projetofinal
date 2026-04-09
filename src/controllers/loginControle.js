const User = require('../models/User'); 
exports.index = (req, res) => {
    res.render('login'); 
};

exports.register = async (req, res) => {
    const { nome, email, senha } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) return res.send("Usuário já existe!");

        user = new User({ nome, email, senha });
        await user.save();
        res.redirect('/');
    } catch (err) {
        res.status(500).send("Erro no servidor");
    }
};

exports.login = async (req, res) => {
    const { email, senha } = req.body;
    try {
        const user = await User.findOne({ email, senha });
        if (!user) return res.send("E-mail ou senha incorretos.");
        
        res.send(`Bem-vindo, ${user.nome}! Login realizado.`);
    } catch (err) {
        res.status(500).send("Erro no servidor");
    }
};