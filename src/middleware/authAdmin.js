const Pet = require("../models/pet");

const adminOnly = async (req, res, next) => {
  try {
    const isOwner = req.params.id
      ? await Pet.findById(req.params.id).then(pet => pet ? pet.usuario.toString() === req.user.id : false)
      : false;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "Acesso negado"
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      message: "Erro no servidor ao validar permissões",
      error: error.message
    });
  }
};

module.exports = { adminOnly };