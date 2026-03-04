import 'dotenv/config';
import app from './app';
import http from 'http';
import { initSocket } from './utils/socket';
import { startCronJobs } from './utils/cron';

const PORT = process.env.PORT || 8000;

const server = http.createServer(app);

// Initialize WebSockets attached to HTTP Server
initSocket(server);

// Start background cron jobs
startCronJobs();

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`WebSockets enabled and Cron jobs listening.`);
});
