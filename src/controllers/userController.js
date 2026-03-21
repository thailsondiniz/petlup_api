const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
// Gerar Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// Registrar novo usuário
exports.registerUser = async (req, res) => {
    const { name, email, telefone, password } = req.body;

    if (!name || !email || !telefone || !password) {
        return res.status(400).json({ message: 'Preencha todos os campos' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
        return res.status(400).json({ message: 'Usuário já existe' });
    }

    const user = await User.create({ name, email, telefone, password });

    res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        telefone: user.telefone,
        token: generateToken(user.id),
    });
};

// Login
exports.loginUser = async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
        res.json({
            _id: user.id,
            name: user.name,
            email: user.email,
            telefone:user.telefone,
            token: generateToken(user.id),
        });
    } else {
        res.status(401).json({ message: 'Credenciais inválidas' });
    }
};

//Buscar usuario ID
exports.findUserById = async (req, res) => {
    try {
        const usuario = await User.findById(req.params.id);
        if(usuario){
            res.json(usuario);
        }else{
            res.status(404).send('Usuário não encontrado');
        }
    } catch (error) {
        res.status(500).send('Erro ao buscar o usuário');
    }
}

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
      { new: true } 
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: "Erro ao atualizar usuário" });
  }
};


// Atualizar foto de perfil com upload (multer)
exports.updateUserPhoto = async (req, res) => {
    const { id } = req.params;

    if (req.user.id !== id) {
        return res.status(403).json({ message: "Não autorizado" });
    }

    try {
        if (!req.file) {
            return res.status(400).json({ message: "Nenhum arquivo enviado" });
        }

        const updatedUser = await User.findByIdAndUpdate(
            id,
            {
                $set: {
                    imagemPerfil: [req.file.filename],
                },
            },
            { new: true }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({ message: "Usuário não encontrado" });
        }

        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: "Erro ao atualizar foto de perfil" });
    }
};