const mongoose = require('mongoose');


const connectDB = async () => {
    try {
        await mongoose.connect('mongodb+srv://admin:1235@cluster.mongodb.net/Subject217');
        console.log('✅ MongoDB Conectado!');
    } catch (err) {
        console.error('❌ Erro ao conectar:', err.message);
        process.exit(1);
    }
};

module.exports = connectDB;