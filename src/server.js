const express = require('express');
const multer = require('multer');
const path = require('path'); // Importante para la ruta de la web
const messageQueue = require('./queue');
const { uploadImageToMeta } = require('./whatsapp');
require('./worker');

// 1. PRIMERO CREAMOS LA APP (Esto debe ir antes de usar app.use)
const app = express();

// 2. Configuración de Multer (para recibir archivos)
const upload = multer({ storage: multer.memoryStorage() });

// 3. Middlewares
app.use(express.json());

// 4. AQUÍ SERVIMOS LA PÁGINA WEB (Frontend)
// Le decimos que la carpeta 'public' (que está un nivel arriba de 'src') es pública
app.use(express.static(path.join(__dirname, '../public')));

// 5. Endpoint de la API
app.post('/api/launch-campaign', upload.single('image'), async (req, res) => {
    try {
        // Validar imagen
        if (!req.file) return res.status(400).json({ error: "Falta la imagen (key: 'image')" });
        
        const { numbers, templateName } = req.body;
        
        // Validar y parsear números
        let numberList;
        try {
            numberList = JSON.parse(numbers);
        } catch {
            // Si viene como texto separado por comas desde el frontend
            if (typeof numbers === 'string') {
                numberList = numbers.split(',').map(n => n.trim());
            } else {
                numberList = [numbers];
            }
        }

        console.log(`Recibida campaña para ${numberList.length} números.`);

        // Subir imagen UNA VEZ a Meta
        const mediaId = await uploadImageToMeta(req.file.buffer, req.file.mimetype);

        // Encolar trabajos
        const jobs = numberList.map(num => ({
            name: `msg-${num}`,
            data: { 
                phoneNumber: num, 
                mediaId: mediaId, 
                templateName: templateName 
            }
        }));

        await messageQueue.addBulk(jobs);

        res.json({ success: true, message: "Campaña en proceso", mediaId });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

// 6. Arrancar el servidor
app.listen(3000, () => console.log('✅ Server listo en puerto 3000. Abre http://localhost:3000'));