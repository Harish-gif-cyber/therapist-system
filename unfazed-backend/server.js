const http = require('http');
const dotenv = require('dotenv');
const { Server } = require('socket.io');

// Load environment variables
dotenv.config();

const app = require('./src/app');
const connectDB = require('./src/config/db');
const initChatSocket = require('./src/sockets/chatSocket');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // 1. Connect Database
    await connectDB();

    // 2. Create HTTP & Socket.io server
    const server = http.createServer(app);
    const io = new Server(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
      },
    });

    // 3. Initialize real-time chat socket handlers
    initChatSocket(io);

    // 4. Start listening
    return new Promise((resolve) => {
      server.listen(PORT, () => {
        console.log(`===============================================`);
        console.log(`🚀 Unfazed Backend Server running on port ${PORT}`);
        console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
        console.log(`💬 Socket.io chat listening on /chat namespace`);
        console.log(`===============================================`);
        resolve(server);
      });
    });
  } catch (error) {
    console.error('Fatal Server Startup Error:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer, app };
