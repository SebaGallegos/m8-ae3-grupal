const express = require('express');
const fileUpload = require('express-fileupload');
const path = require('path');
const fs = require('fs');

// En caso de que la carpeta uploads no exista
// se crea de manera automática apenas se inicie el servidor
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const ALLOWED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.gif', '.pdf'];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const app = express();
const PORT = 3000;

app.use(fileUpload());

// POST - upload
// ruta que se encarga de subir archivos al servidor
app.post('/upload', (req, res) => {
  if (!req.files || !req.files.file) {
    return res.status(400)
      .json({ error: 'No se ha subido ningún archivo' });
  }

  if (!ALLOWED_EXTENSIONS.includes(path.extname(req.files.file.name).toLowerCase())) {
    return res.status(400)
      .json({ error: 'Tipo de archivo no permitido' });
  }

  if (req.files.file.size >= MAX_FILE_SIZE) {
    return res.status(400)
      .json({ error: 'El archivo excede el tamaño máximo permitido de 5MB' });
  }

  let file = req.files.file;
  let uploadPath = path.join(__dirname, 'uploads', file.name);

  if (fs.existsSync(uploadPath)) {
    // marca de tiempo antes del nombre del archivo
    file.name = `${Date.now()}-${file.name}`;
    uploadPath = path.join(__dirname, 'uploads', file.name);
  }

  file.mv(uploadPath, (err) => {
    if (err) {
      console.error(err);
      return res.status(500)
        .json({ error: 'Error al subir el archivo' });
    }

    res.status(200)
      .json({
        message: 'Archivo subido correctamente',
        ruta: `/uploads/${file.name}`,
        mimeType: file.mimetype,
        size: (file.size / 1024).toFixed(2) + ' KB',
      });
  });
});

// middleware en general que maneja error 404 si hacemos petición a 
// cualquier ruta que no sea /upload
app.use((req, res, next) => {
  res.status(404)
    .json({ error: 'Ruta no encontrada, debes hacer la petición POST a /upload' });
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});