const cloudinary = require('../config/cloudinary');
const { Readable } = require('stream');

/**
 * Faz upload de um buffer de imagem para o Cloudinary.
 * @param {Buffer} fileBuffer - O buffer do arquivo enviado pelo Multer.
 * @param {string} folder - Pasta de destino no Cloudinary.
 * @returns {Promise<object>} O resultado do upload contendo a URL e public_id.
 */
const uploadToCloudinary = (fileBuffer, folder = 'petlup') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    const readable = new Readable();
    readable._read = () => {};
    readable.push(fileBuffer);
    readable.push(null);
    readable.pipe(stream);
  });
};

/**
 * Remove uma imagem do Cloudinary pelo seu public_id.
 * @param {string} publicId - O public_id da imagem no Cloudinary.
 * @returns {Promise<object>} O resultado da deleção.
 */
const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error('Erro ao deletar imagem do Cloudinary:', error.message);
    throw error;
  }
};

/**
 * Extrai o public_id do Cloudinary a partir da URL da imagem.
 * Exemplo de URL: https://res.cloudinary.com/.../petlup/imagem_123.jpg -> petlup/imagem_123
 * @param {string} url - A URL completa da imagem.
 * @returns {string|null} O public_id correspondente ou null.
 */
const extractPublicIdFromUrl = (url) => {
  if (!url || !url.includes('cloudinary.com')) return null;
  try {
    const parts = url.split('/');
    // Encontra a pasta correspondente (geralmente depois de /upload/vXXXXXX/)
    const uploadIndex = parts.indexOf('upload');
    if (uploadIndex === -1) return null;

    // Remove o upload e a versão (ex: v12345678)
    let pathParts = parts.slice(uploadIndex + 1);
    if (pathParts[0].startsWith('v') && !isNaN(pathParts[0].substring(1))) {
      pathParts = pathParts.slice(1);
    }

    const pathWithExtension = pathParts.join('/');
    // Remove a extensão do arquivo (.jpg, .png, etc.)
    const publicId = pathWithExtension.substring(0, pathWithExtension.lastIndexOf('.'));
    return publicId;
  } catch (error) {
    console.error('Erro ao extrair public_id da URL:', error.message);
    return null;
  }
};

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary,
  extractPublicIdFromUrl
};
