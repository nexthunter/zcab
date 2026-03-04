import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';

let io: Server;

export const initSocket = (server: HttpServer) => {
    io = new Server(server, {
        cors: {
            origin: '*', // For development. In production, restrict to allowed origins.
            methods: ['GET', 'POST']
        }
    });

    io.use((socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error('Authentication error'));
        }
        jwt.verify(token, process.env.JWT_SECRET as string, (err: any, decoded: any) => {
            if (err) return next(new Error('Authentication error'));
            socket.data.user = decoded;
            next();
        });
    });

    io.on('connection', (socket) => {
        console.log(`User connected via socket: ${socket.data.user.id}`);

        // Join a room specific to the user for direct messaging
        socket.join(socket.data.user.id);

        // If Admin, join an 'admins' room to receive all broadcasts
        if (socket.data.user.role === 'ADMIN') {
            socket.join('admins');
        }

        socket.on('location_update', (data) => {
            if (socket.data.user.role === 'DRIVER') {
                // Broadcast location to all admins
                io.to('admins').emit('driver_location', {
                    driverId: socket.data.user.id,
                    latitude: data.latitude,
                    longitude: data.longitude,
                    timestamp: new Date().toISOString()
                });
            }
        });

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.data.user.id);
        });
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized');
    }
    return io;
};
