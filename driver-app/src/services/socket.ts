import { io } from 'socket.io-client';

// Points to the backend WebSocket server
const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL || 'http://127.0.0.1:8000';

export const socket = io(SOCKET_URL, {
    autoConnect: false, // We'll connect manually when logged in
});

export const connectSocket = (token: string) => {
    socket.auth = { token };
    socket.connect();
};

export const disconnectSocket = () => {
    if (socket.connected) {
        socket.disconnect();
    }
};

export const emitLocationUpdate = (driverId: string, latitude: number, longitude: number) => {
    if (socket.connected) {
        socket.emit('location_update', { driverId, latitude, longitude });
    }
};
