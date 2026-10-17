// import app from './src/index.js';
//importar mongoose
// import mongoose from 'mongoose';
require('dotenv').config();
const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');
const userRoutes = require('./src/routes/userRoutes');
const petRoutes = require('./src/routes/petRoutes');
const postRoutes = require('./src/routes/postRoutes')
const enumsRoutes = require("./src/routes/enums");
const adoptionRoutes = require('./src/routes/adoptionRoutes');
const reportRoutes = require('./src/routes/reportRoutes');
const app = express();
app.set('trust proxy', 1);
app.use(express.json());
app.use(cors()); 
const port = process.env.PORT || 3000;

// Rotas
app.use('/uploads', express.static('uploads'));
app.use('/api/users', userRoutes);
app.use('/api/pets', petRoutes);
app.use("/api/enums", enumsRoutes);
app.use("/api/posts", postRoutes);
app.use('/api/adoptions', adoptionRoutes);
app.use('/api/reports', reportRoutes);

// Endpoint de ping para manter ativo no Render
app.get('/api/ping', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'Keep-alive ping bem-sucedido!' });
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Conectado ao MongoDB Atlas'))
    .catch((error) => console.error('Erro ao conectar ao MongoDB:', error));

mongoose.connection.on('error', err => {
    console.error('Erro de conexão pós-inicialização do MongoDB:', err);
});

mongoose.connection.on('disconnected', () => {
    console.warn('Conexão com o MongoDB perdida!');
});

const http = require('http');
const https = require('https');

function startSelfPing() {
    const url = process.env.RENDER_EXTERNAL_URL || process.env.API_URL;
    if (!url) {
        console.log('Self-ping desativado: RENDER_EXTERNAL_URL ou API_URL não configurada.');
        return;
    }

    const pingUrl = `${url.replace(/\/$/, '')}/api/ping`;
    const interval = 10 * 60 * 1000; // 10 minutos

    setInterval(() => {
        const client = pingUrl.startsWith('https') ? https : http;
        client.get(pingUrl, (res) => {
            console.log(`Self-ping enviado para ${pingUrl} - Status: ${res.statusCode}`);
        }).on('error', (err) => {
            console.error('Erro no self-ping:', err.message);
        });
    }, interval);

    console.log(`Self-ping configurado para ${pingUrl} a cada 10 minutos.`);
}

app.listen(port, ()=>{
    console.log(`Servidor rodando com sucesso!`);
    startSelfPing();
})
