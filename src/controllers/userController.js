const { create } = require("../models/pet");
const User = require("../models/user");
const UserService = require("../services/userService");
const { uploadToCloudinary, deleteFromCloudinary, extractPublicIdFromUrl } = require("../services/cloudinaryService");

exports.registerUser = async (req, res) => {
  try {
    const newUser = await UserService.registerUser(req.body);
    res.status(201).json({
      message: "Usuário registrado com sucesso",
      data: {
        _id: newUser.id,
        name: newUser.name,
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erro ao registrar usuário: " + error.message });
  }
};

// Login
exports.loginUser = async (req, res) => {
  try {
    const user = await UserService.loginUser(req.body);
    res.json({
      message: "Login bem-sucedido",
      token: user.token,
      user: {
        _id: user.id,
        name: user.name,
        role: user.role || "user",
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Erro ao fazer login: " + error.message });
  }
};

//Buscar usuario ID
exports.findUserById = async (req, res) => {
  try {
    const usuario = await User.findById(req.params.id);
    if (usuario) {
      res.json({
        _id: usuario._id,
        name: usuario.name,
        descricao: usuario.descricao,
        imagemPerfil: usuario.imagemPerfil,
        createdAt: usuario.createdAt,
      });
    } else {
      res.status(404).send("Usuário não encontrado");
    }
  } catch (error) {
    res.status(500).send("Erro ao buscar o usuário");
  }
};

// Atualizar usuário (telefone, descricao, imagemPerfil)
exports.updateUser = async (req, res) => {
  const { id } = req.params;

  if (req.user.id !== id) {
    return res.status(403).json({ message: "Não autorizado" });
  }

  try {
    const { telefone, descricao, imagemPerfil } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      id,
      {
        $set: {
          telefone,
          descricao,
          imagemPerfil,
        },
      },
      { new: true },
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: "Erro ao atualizar usuário" });
  }
};

// Atualizar foto de perfil com upload (multer no Cloudinary)
exports.updateUserPhoto = async (req, res) => {
  const { id } = req.params;

  if (req.user.id !== id) {
    return res.status(403).json({ message: "Não autorizado" });
  }

  try {
    if (!req.file) {
      return res.status(400).json({ message: "Nenhum arquivo enviado" });
    }

    // Busca o usuário atual para deletar a foto antiga, se existir
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    // Deleta a foto antiga do Cloudinary se ela existir
    if (user.imagemPerfil && user.imagemPerfil.length > 0) {
      const oldPicUrl = user.imagemPerfil[0];
      const oldPublicId = extractPublicIdFromUrl(oldPicUrl);
      if (oldPublicId) {
        await deleteFromCloudinary(oldPublicId);
      }
    }

    // Faz upload da nova foto de perfil para o Cloudinary
    const result = await uploadToCloudinary(req.file.buffer, 'petlup/perfis');

    const updatedUser = await User.findByIdAndUpdate(
      id,
      {
        $set: {
          imagemPerfil: [result.secure_url],
        },
      },
      { new: true },
    ).select("-password");

    res.json(updatedUser);
  } catch (error) {
    console.error("Erro ao atualizar foto de perfil:", error);
    res.status(500).json({ message: "Erro ao atualizar foto de perfil: " + error.message });
  }
};
