import { io } from 'socket.io-client';

const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:4000';

let socket = null;

export const connectSocket = () => {
  if (!socket) {
    socket = io(WS_URL, {
      transports: ['websocket'],
      autoConnect: true,
    });

    socket.on('connect', () => {
      console.log('✅ Conectado ao servidor WebSocket');
    });

    socket.on('disconnect', () => {
      console.log('❌ Desconectado do servidor WebSocket');
    });

    socket.on('error', (error) => {
      console.error('❌ Erro no WebSocket:', error);
    });
  }

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => {
  if (!socket) {
    return connectSocket();
  }
  return socket;
};

export default {
  connect: connectSocket,
  disconnect: disconnectSocket,
  get: getSocket,
};
