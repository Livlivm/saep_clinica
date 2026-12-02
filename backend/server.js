
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();

app.use(express.json());
app.use(cors());

const usuarioRoutes = require('./src/routes/usuario.routes');
const tutorRoutes = require('./src/routes/tutor.routes');
const petRoutes = require('./src/routes/pet.routes');
const agendamentoRoutes = require('./src/routes/agendamento.routes');

app.use('/usuario', usuarioRoutes);
app.use('/tutor', tutorRoutes);
app.use('/pet', petRoutes);
app.use('/agendamento', agendamentoRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log('JWT configurada:', !!process.env.JWT_SECRET);
});
