const Pet = require("../models/pet");
const mongoose = require("mongoose");

const adminOnly = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({
        message: "Acesso negado. Apenas administradores."
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      message: "Erro no servidor ao validar permissões de administrador",
      error: error.message
    });
  }
};

const checkPetOwnershipOrAdmin = async (req, res, next) => {
  try {
    const petId = req.params.id;

    if (!petId) {
      return res.status(400).json({ message: "ID do pet é necessário" });
    }

    if (!mongoose.Types.ObjectId.isValid(petId)) {
      return res.status(400).json({ message: "ID do pet inválido" });
    }

    const pet = await Pet.findById(petId);
    if (!pet) {
      return res.status(404).json({ message: "Pet não encontrado" });
    }

    const isOwner = pet.usuario.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "Acesso negado. Você não tem permissão para alterar este pet."
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      message: "Erro no servidor ao validar permissões do pet",
      error: error.message
    });
  }
};

module.exports = { adminOnly, checkPetOwnershipOrAdmin };