const rateLimit = require('express-rate-limit');

// Limite para a rota de solicitar recuperação de senha (Forgot Password)
// Máximo 5 requisições por IP a cada 15 minutos
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5,
  standardHeaders: true, // Retorna headers `RateLimit-*`
  legacyHeaders: false, // Desativa headers `X-RateLimit-*`
  message: {
    message: 'Muitas solicitações de recuperação a partir deste endereço. Por favor, aguarde 15 minutos antes de tentar novamente.',
  },
});

// Limite para a rota de redefinir a senha (Reset Password)
// Máximo 10 tentativas por IP a cada 15 minutos (previne ataques de força bruta no token)
const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Muitas tentativas de redefinição de senha. Por favor, aguarde 15 minutos antes de tentar novamente.',
  },
});

// Limite para a rota de login
// Máximo 15 tentativas de login por IP a cada 15 minutos (proteção contra força bruta de senha)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Muitas tentativas de login. Por favor, aguarde 15 minutos antes de tentar novamente.',
  },
});

// Limite para criação de novos pets
// Máximo 15 cadastros por IP a cada 15 minutos (previne spam e sobrecarga de upload)
const createPetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Muitos pets cadastrados recentemente a partir deste endereço. Por favor, aguarde alguns minutos antes de cadastrar novos pets.',
  },
});

module.exports = {
  forgotPasswordLimiter,
  resetPasswordLimiter,
  loginLimiter,
  createPetLimiter,
};
