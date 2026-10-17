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
        trim: true,
        lowercase: true,
        validate: {
            validator: function (v) {
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
            },
            message: props => `${props.value} não é um e-mail válido!`
        }
    },
    telefone: {
        type: String,
        required: [true, 'Por favor adicione um telefone'],
        validate: {
            validator: function (v) {
                const clean = v.replace(/\D/g, '');
                return clean.length >= 10 && clean.length <= 11;
            },
            message: props => `${props.value} não é um telefone válido! Deve conter o DDD e ter 10 ou 11 dígitos.`
        }
    },
    descricao: {
        type: String,
        required: false,
    },
    imagemPerfil: [{ type: String }],
    imagemCapa: { type: String, default: null },
    passwordResetToken: { type: String, default: null },
    passwordResetExpires: { type: Date, default: null },
    passwordResetLastSent: { type: Date, default: null },
    favoritos: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Pet' }],
    password: {
        type: String,
        required: [true, 'Por favor adicione uma senha'],
    },
    role: {
        type: String,
        enum: ['user', 'admin', 'moderator'],
        default: 'user'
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
