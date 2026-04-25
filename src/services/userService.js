const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Gerar Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

class UserService {
  async registerUser(body) {
    try {
      const { name, email, telefone, password } = body;

      if (!name || !email || !password) {
        throw new Error("Nome, email e senha são obrigatórios");
      }

      const userExists = await User.findOne({ email });
      if (userExists) {
        throw new Error("Usuário com este email já existe");
      }

      const newUser = new User({ name, email, telefone, password });
      await newUser.save();
      newUser.token = generateToken(newUser.id);
      return newUser;
    } catch (error) {
      throw new Error("Erro ao registrar usuário: " + error.message);
    }
  }

  async loginUser(body) {
    try {
      const { email, password } = body;
      const user = await User.findOne({ email });

      if (user && (await bcrypt.compare(password, user.password))) {
        user.token = generateToken(user.id);
        await user.save();
        return user;
      } else {
        throw new Error("Credenciais inválidas");
      }
    } catch (error) {
      throw new Error("Erro ao fazer login: " + error.message);
    }
  }

  async findUserById(id) {
    try {
      const user = await User.findById(id);
      if (user) {
        return user;
      } else {
        throw new Error("Usuário não encontrado");
      }
    } catch (error) {
      throw new Error("Erro ao buscar usuário: " + error.message);
    }
  }

  async updateUser(id, body) {
    try {
      const user = await User.findById(id);
      if (!user) {
        throw new Error("NOT_FOUND");
      }
      if (user.id.toString() !== id.toString()) {
        throw new Error("FORBIDDEN");
      }
      const userUpdated = await User.findByIdAndUpdate(id, body, { new: true });
      return userUpdated;
    } catch (error) {
      throw new Error("Erro ao atualizar usuário: " + error.message);
    }
  }
}

module.exports = new UserService();
