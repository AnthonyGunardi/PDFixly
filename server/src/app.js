const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const fileUpload = require('express-fileupload');
const logger = require('./utils/logger');

const routes = require('./routes');

const app = express();

const allowedOrigins = [
  'https://sdp.hadiahkugratis.com',
  'https://sdp-dev.hadiahkugratis.com',
  'https://stardigital.id',
  'https://staging.stardigital.id',
  'http://localhost:5173',
];

const corsOptions = {
  origin: function (origin, callback) {
    // allow requests with no origin (e.g., mobile apps, Postman)
    if (!origin) return callback(null, true);

    // enable localhost for development
    const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

    if (allowedOrigins.includes(origin) || isLocalhost) {
      return callback(null, true);
    } else {
      const err = new Error('Not allowed by CORS');
      err.name = 'CORS_ERROR';
      err.origin = origin;
      return callback(err, false);
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
};

app.use(cors(corsOptions));

app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        imgSrc: ["'self'", 'data:'],
      },
    },
    crossOriginResourcePolicy: {
      policy: 'cross-origin',
    },
  }),
);

// IMPORTANT: fileUpload must operate before other body parsers for multipart forms
app.use(
  fileUpload({
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    abortOnLimit: true,
    debug: process.env.NODE_ENV !== 'test', // Enable debug logging for upload, except test
    useTempFiles: true,
    tempFileDir: path.join(__dirname, 'tmp'),
  }),
);



app.use(express.json({ limit: '50mb' }));

app.use(express.urlencoded({ extended: true }));
app.use(
  express.static(path.join(__dirname, 'public'), {
    setHeaders: (res) => {
      res.setHeader('Access-Control-Allow-Origin', '*'); // Allow requests from any origin
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin'); // Allow embedding across domains
    },
  }),
);

const { apiLimiter } = require('./middlewares/rateLimiter');

app.use('/api', apiLimiter, routes);


app.use((err, req, res, next) => {
  logger.error(`${err.status || 500} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  res.status(err.status || 500).json({ error: err.message });
});

module.exports = app;
