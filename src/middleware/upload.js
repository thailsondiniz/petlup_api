const multer = require('multer');

// Configuração de armazenamento em memória (memoryStorage)
const storage = multer.memoryStorage();

// Filtro para aceitar apenas imagens comuns (jpeg, png, webp)
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Formato de arquivo inválido. Apenas imagens (JPEG, PNG, WebP) são permitidas.'), false);
  }
};

// Instância do Multer com limite de tamanho de 5MB por arquivo
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5 MB
  }
});

module.exports = upload;
