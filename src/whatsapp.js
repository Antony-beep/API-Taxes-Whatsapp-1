const axios = require('axios');
const FormData = require('form-data');
const https = require('https');
require('dotenv').config();

const PHONE_ID = process.env.META_PHONE_ID;
const TOKEN = process.env.META_TOKEN;
const agent = new https.Agent({ family: 4 }); // Fuerza IPv4

// 1. Subir imagen (Ahora sí funcionará porque estás verificado)
async function uploadImageToMeta(fileBuffer, mimeType) {
    try {
        console.log("📤 Subiendo imagen a Meta...");
        const form = new FormData();
        form.append('file', fileBuffer, { filename: 'upload.jpg', contentType: mimeType });
        form.append('messaging_product', 'whatsapp');

        const response = await axios.post(
            `https://graph.facebook.com/v24.0/${PHONE_ID}/media`,
            form,
            {
                headers: { ...form.getHeaders(), Authorization: `Bearer ${TOKEN}` },
                httpsAgent: agent
            }
        );
        console.log("✅ Imagen subida. ID:", response.data.id);
        return response.data.id;
    } catch (error) {
        console.error("❌ Falló la subida:", error.response ? error.response.data : error.message);
        throw error;
    }
}

// 2. Enviar mensaje con el ID de la imagen en el Header
async function sendTemplateMessage(phoneNumber, mediaId, templateName, variableText) {
    console.log(`📨 Enviando plantilla '${templateName}' a ${phoneNumber}...`);
    
    try {
        await axios.post(
            `https://graph.facebook.com/v24.0/${PHONE_ID}/messages`,
            {
                messaging_product: "whatsapp",
                to: phoneNumber,
                type: "template",
                template: {
                    name: templateName,
                    language: { code: "es_AR" }, // Tu idioma (Spanish ARG)
                    components: [
                        {
                            type: "header", // AQUÍ VA LA IMAGEN OBLIGATORIA
                            parameters: [{ type: "image", image: { id: mediaId } }]
                        },
                        // Si tu plantilla NO tiene variable {{1}} en el texto, 
                        // comenta o borra todo este bloque 'type: body' de abajo:
                        /* {
                            type: "body",
                            parameters: [{ type: "text", text: variableText || "Usuario" }]
                        }
                        */
                    ]
                }
            },
            {
                headers: { Authorization: `Bearer ${TOKEN}` },
                httpsAgent: agent
            }
        );
        console.log(`🚀 Mensaje enviado a ${phoneNumber}`);
    } catch (error) {
        console.error(`💀 Error envío:`, error.response ? JSON.stringify(error.response.data, null, 2) : error.message);
    }
}

module.exports = { uploadImageToMeta, sendTemplateMessage };