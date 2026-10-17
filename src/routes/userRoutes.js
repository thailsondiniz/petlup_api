const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  findUserById,
  updateUser,
  updateUserPhoto,
  updateUserCoverPhoto,
  forgotPassword,
  resetPassword,
  getFavorites,
  toggleFavorite,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  forgotPasswordLimiter,
  resetPasswordLimiter,
  loginLimiter,
} = require('../middleware/rateLimiter');

// Rotas públicas
router.post('/register', registerUser);
router.post('/login', loginLimiter, loginUser);
router.get('/:id', findUserById);

// Rotas de recuperação de senha (protegidas com rate limit contra spam/força bruta)
router.post('/auth/forgot-password', forgotPasswordLimiter, forgotPassword);
router.post('/auth/reset-password', resetPasswordLimiter, resetPassword);

// Rotas de favoritos (requer autenticação)
router.get('/favorites/my', protect, getFavorites);
router.post('/favorites/toggle/:petId', protect, toggleFavorite);

// Rotas protegidas (requer autenticação JWT)
router.put('/:id', protect, updateUser);
router.put('/:id/foto', protect, upload.single('imagemPerfil'), updateUserPhoto);
router.put('/:id/capa', protect, upload.single('imagemCapa'), updateUserCoverPhoto);

module.exports = router;
