require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const xss = require('xss-clean');
const cookieParser = require('cookie-parser');
const socketio = require('socket.io');
const connectDB = require('./config/db');
const logger = require('./utils/logger');
const rateLimit = require('express-rate-limit');

// Connect to Database
connectDB();

const app = express();
const server = http.createServer(app);
const io = socketio(server, {
    cors: {
        origin: '*', // Adjust for production
        methods: ['GET', 'POST']
    }
});

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per `window`
    message: 'Terlalu banyak permintaan dari IP ini, silakan coba lagi dalam 15 menit',
    standardHeaders: true,
    legacyHeaders: false,
});

const authLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // Limit each IP to 10 requests per hour for auth
    message: 'Terlalu banyak percobaan login, silakan coba lagi dalam 1 jam',
    standardHeaders: true,
    legacyHeaders: false,
});

// Middleware
app.use(limiter);
app.use('/api/v1/auth', authLimiter);
app.use(express.json());
app.use(cookieParser());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(compression());
app.use(xss());

// Attach io to req
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Real-time connections
io.on('connection', (socket) => {
    logger.info(`New client connected: ${socket.id}`);

    socket.on('join', (room) => {
        socket.join(room);
        logger.info(`Socket ${socket.id} joined room ${room}`);
    });

    socket.on('disconnect', () => {
        logger.info(`Client disconnected: ${socket.id}`);
    });
});

// Mount routers
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/cars', require('./routes/cars'));
app.use('/api/v1/branches', require('./routes/branches'));
app.use('/api/v1/bookings', require('./routes/bookings'));
app.use('/api/v1/loyalty', require('./routes/loyalty'));
app.use('/api/v1/referrals', require('./routes/referrals'));
app.use('/api/v1/weather', require('./routes/weather'));
app.use('/api/v1/verification', require('./routes/verification'));
app.use('/api/v1/chatbot', require('./routes/chatbot'));
app.use('/api/v1/fleet', require('./routes/fleet'));
app.use('/api/v1/newsletter', require('./routes/newsletter'));
app.use('/api/v1/iot', require('./routes/iot'));

// Error Handling Middleware
const errorHandler = require('./middleware/error');
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

module.exports = { app, server, io };
