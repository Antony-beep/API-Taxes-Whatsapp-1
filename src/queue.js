// src/queue.js
const { Queue } = require('bullmq');

// Creamos la cola "envios-masivos"
const messageQueue = new Queue('whatsapp-marketing', {
    connection: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT
    }
});

module.exports = messageQueue;