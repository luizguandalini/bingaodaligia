const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Importar rotas
const themeRoutes = require('./routes/themes');
const roomRoutes = require('./routes/rooms');

// Usar rotas
app.use('/api/themes', themeRoutes);
app.use('/api/rooms', roomRoutes);

// Rota de health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Bingo Lugia API is running!' });
});

// WebSocket para multiplayer
const gameSocket = require('./socket/game');
gameSocket(io);

const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
  console.log(`🎮 Bingo Lugia Backend rodando na porta ${PORT}`);
  console.log(`🔌 WebSocket pronto para conexões`);
});

module.exports = { app, io };
