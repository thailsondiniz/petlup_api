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
app.use('/api/reports', reportRoutes)

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Conectado ao MongoDB Atlas'))
    .catch((error) => console.error('Erro ao conectar ao MongoDB:', error));

mongoose.connection.on('error', err => {
    console.error('Erro de conexão pós-inicialização do MongoDB:', err);
});

mongoose.connection.on('disconnected', () => {
    console.warn('Conexão com o MongoDB perdida!');
});


app.listen(port, ()=>{
    console.log(`Servidor rodando na porta http://localhost:${port}`);
})
