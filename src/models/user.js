const mongoose = require("mongoose");
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Por favor adicione um nome'],
    },
    email: {
        type: String,
        required: [true, 'Por favor adicione um email'],
        unique: true,
    },
    telefone: {
        type: String,
        required: false,
    },
    descricao: {
        type: String,
        required: false,
    },
    imagemPerfil: [{ type: String }],
    password: {
        type: String,
        required: [true, 'Por favor adicione uma senha'],
    },
    role: {
        type: String,
        enum: ['user', 'admin', 'moderator']
    },
    isBlocked: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true,
});

// Criptografar a senha antes de salvar
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

module.exports = mongoose.model('user', userSchema);
