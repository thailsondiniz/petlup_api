const crypto = require('crypto');
const User = require('../models/user');
const Pet = require('../models/pet');
const UserService = require('../services/userService');
const { uploadToCloudinary, deleteFromCloudinary, extractPublicIdFromUrl } = require('../services/cloudinaryService');
const { sendPasswordResetEmail } = require('../services/emailService');

exports.registerUser = async (req, res) => {
  try {
    const newUser = await UserService.registerUser(req.body);
    res.status(201).json({
      message: 'Usuário registrado com sucesso',
      data: {
        _id: newUser.id,
        name: newUser.name,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao registrar usuário: ' + error.message });
  }
};

// Login
exports.loginUser = async (req, res) => {
  try {
    const user = await UserService.loginUser(req.body);
    res.json({
      message: 'Login bem-sucedido',
      token: user.token,
      user: {
        _id: user.id,
        name: user.name,
        role: user.role || 'user',
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao fazer login: ' + error.message });
  }
};

// Buscar usuário por ID (público)
exports.findUserById = async (req, res) => {
  try {
    const usuario = await User.findById(req.params.id);
    if (usuario) {
      res.json({
        _id: usuario._id,
        name: usuario.name,
        descricao: usuario.descricao,
        imagemPerfil: usuario.imagemPerfil,
        imagemCapa: usuario.imagemCapa,
        createdAt: usuario.createdAt,
      });
    } else {
      res.status(404).send('Usuário não encontrado');
    }
  } catch (error) {
    res.status(500).send('Erro ao buscar o usuário');
  }
};

// Atualizar nome e descrição do perfil (autenticado)
exports.updateUser = async (req, res) => {
  const { id } = req.params;

  if (req.user.id !== id) {
    return res.status(403).json({ message: 'Não autorizado' });
  }

  try {
    const { name, descricao } = req.body;

    // Validações básicas de segurança
    if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80)) {
      return res.status(400).json({ message: 'Nome deve ter entre 2 e 80 caracteres.' });
    }
    if (descricao !== undefined && typeof descricao === 'string' && descricao.length > 500) {
      return res.status(400).json({ message: 'Descrição deve ter no máximo 500 caracteres.' });
    }

    const fieldsToUpdate = {};
    if (name !== undefined) fieldsToUpdate.name = name.trim();
    if (descricao !== undefined) fieldsToUpdate.descricao = descricao;

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: fieldsToUpdate },
      { new: true }
    ).select('-password -passwordResetToken -passwordResetExpires -passwordResetLastSent');

    if (!updatedUser) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao atualizar usuário' });
  }
};

// Atualizar foto de perfil com upload (Cloudinary)
exports.updateUserPhoto = async (req, res) => {
  const { id } = req.params;

  if (req.user.id !== id) {
    return res.status(403).json({ message: 'Não autorizado' });
  }

  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Nenhum arquivo enviado' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    // Deleta a foto antiga do Cloudinary se existir
    if (user.imagemPerfil && user.imagemPerfil.length > 0) {
      const oldPublicId = extractPublicIdFromUrl(user.imagemPerfil[0]);
      if (oldPublicId) await deleteFromCloudinary(oldPublicId);
    }

    const result = await uploadToCloudinary(req.file.buffer, 'petlup/perfis');

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: { imagemPerfil: [result.secure_url] } },
      { new: true }
    ).select('-password -passwordResetToken -passwordResetExpires -passwordResetLastSent');

    res.json(updatedUser);
  } catch (error) {
    console.error('Erro ao atualizar foto de perfil:', error);
    res.status(500).json({ message: 'Erro ao atualizar foto de perfil: ' + error.message });
  }
};

// Atualizar foto de capa com upload (Cloudinary)
exports.updateUserCoverPhoto = async (req, res) => {
  const { id } = req.params;

  if (req.user.id !== id) {
    return res.status(403).json({ message: 'Não autorizado' });
  }

  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Nenhum arquivo enviado' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    // Deleta a foto de capa antiga do Cloudinary se existir
    if (user.imagemCapa) {
      const oldPublicId = extractPublicIdFromUrl(user.imagemCapa);
      if (oldPublicId) await deleteFromCloudinary(oldPublicId);
    }

    const result = await uploadToCloudinary(req.file.buffer, 'petlup/capas');

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: { imagemCapa: result.secure_url } },
      { new: true }
    ).select('-password -passwordResetToken -passwordResetExpires -passwordResetLastSent');

    res.json(updatedUser);
  } catch (error) {
    console.error('Erro ao atualizar foto de capa:', error);
    res.status(500).json({ message: 'Erro ao atualizar foto de capa: ' + error.message });
  }
};

// Esqueci minha senha — gera token seguro e envia email
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'E-mail é obrigatório.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Resposta genérica para evitar enumeração de usuários (segurança)
    if (!user) {
      return res.status(200).json({
        message: 'Se este e-mail estiver cadastrado, você receberá um link de redefinição em breve.',
      });
    }

    // Cooldown por usuário: impede múltiplos envios seguidos para a mesma conta (anti-spam)
    if (user.passwordResetLastSent) {
      const timeSinceLastSent = Date.now() - new Date(user.passwordResetLastSent).getTime();
      const cooldownMs = 2 * 60 * 1000; // 2 minutos de intervalo mínimo entre envios
      if (timeSinceLastSent < cooldownMs) {
        const waitSeconds = Math.ceil((cooldownMs - timeSinceLastSent) / 1000);
        return res.status(429).json({
          message: `Um link de recuperação já foi enviado recentemente. Por favor, aguarde ${waitSeconds} segundos antes de solicitar novamente.`,
        });
      }
    }

    // Gera token criptograficamente seguro
    const rawToken = crypto.randomBytes(32).toString('hex');
    // Armazena hash do token no banco (nunca o token bruto)
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hora
    user.passwordResetLastSent = new Date();
    await user.save({ validateBeforeSave: false });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetUrl = `${frontendUrl}/redefinir-senha?token=${rawToken}&id=${user._id}`;

    try {
      await sendPasswordResetEmail(user.email, user.name, resetUrl);
    } catch (emailError) {
      // Se email falhar, limpa o token e cooldown para permitir nova tentativa
      user.passwordResetToken = null;
      user.passwordResetExpires = null;
      user.passwordResetLastSent = null;
      await user.save({ validateBeforeSave: false });
      console.error('Erro ao enviar email:', emailError);
      return res.status(500).json({ message: 'Erro ao enviar o e-mail. Tente novamente mais tarde.' });
    }

    res.status(200).json({
      message: 'Se este e-mail estiver cadastrado, você receberá um link de redefinição em breve.',
    });
  } catch (error) {
    console.error('Erro no forgotPassword:', error);
    res.status(500).json({ message: 'Erro interno do servidor.' });
  }
};

// Redefinir senha com token válido
exports.resetPassword = async (req, res) => {
  try {
    const { token, id, password } = req.body;

    if (!token || !id || !password) {
      return res.status(400).json({ message: 'Token, ID e nova senha são obrigatórios.' });
    }

    // Validação de força de senha
    if (password.length < 8) {
      return res.status(400).json({ message: 'A senha deve ter no mínimo 8 caracteres.' });
    }

    // Faz hash do token recebido para comparar com o armazenado
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      _id: id,
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() }, // ainda não expirou
    });

    if (!user) {
      return res.status(400).json({ message: 'Token inválido ou expirado. Solicite um novo link.' });
    }

    // Atualiza senha — o pre('save') fará o hash automaticamente
    user.password = password;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    user.passwordResetLastSent = null;
    await user.save();

    res.status(200).json({ message: 'Senha redefinida com sucesso! Faça login com sua nova senha.' });
  } catch (error) {
    console.error('Erro no resetPassword:', error);
    res.status(500).json({ message: 'Erro interno do servidor.' });
  }
};

// Alternar favorito (adicionar ou remover)
exports.toggleFavorite = async (req, res) => {
  try {
    const { petId } = req.params;
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    if (!user.favoritos) {
      user.favoritos = [];
    }

    const index = user.favoritos.findIndex((id) => id.toString() === petId.toString());
    let isFavorited = false;

    if (index > -1) {
      user.favoritos.splice(index, 1);
      isFavorited = false;
    } else {
      user.favoritos.push(petId);
      isFavorited = true;
    }

    await user.save({ validateBeforeSave: false });

    res.json({
      message: isFavorited ? 'Pet adicionado aos favoritos!' : 'Pet removido dos favoritos!',
      isFavorited,
      favoritos: user.favoritos,
    });
  } catch (error) {
    console.error('Erro ao alternar favorito:', error);
    res.status(500).json({ message: 'Erro ao alternar favorito: ' + error.message });
  }
};

// Obter lista de pets favoritados pelo usuário logado
exports.getFavorites = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).populate({
      path: 'favoritos',
      model: 'Pet',
    });

    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    // Filtra caso algum pet tenha sido excluído da base
    const petsFavoritados = (user.favoritos || []).filter(Boolean);

    res.json({
      data: petsFavoritados,
    });
  } catch (error) {
    console.error('Erro ao buscar favoritos:', error);
    res.status(500).json({ message: 'Erro ao buscar favoritos: ' + error.message });
  }
};
