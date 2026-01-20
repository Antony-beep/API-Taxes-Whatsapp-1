const { Worker } = require('bullmq');
const { sendTemplateMessage } = require('./whatsapp');
require('dotenv').config();

const worker = new Worker('whatsapp-marketing', async job => {
    // Ahora extraemos también 'variable1'
    const { phoneNumber, mediaId, templateName, variable1 } = job.data;
    
    await new Promise(r => setTimeout(r, 1000)); // 1 segundo de pausa entre mensajes
    
    // Pasamos los 4 argumentos
    await sendTemplateMessage(phoneNumber, mediaId, templateName, variable1);
    
}, {
    connection: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT
    },
    concurrency: 1 
});

console.log("Worker de envíos iniciado (Modo Estático)...");