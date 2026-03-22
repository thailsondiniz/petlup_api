const petService = require("../services/petService");
const Pet = require("../models/pet");

exports.getAllPets = async (req, res) => {
  try {
    const pets = await petService.getAllPets(20);
    res.status(200).json({
      message: "Pets encontrados com sucesso",
      data: pets,
    });
  } catch (error) {
    // console.log('Erro ao buscar os pets: ' + error.message);
    res.status(500).json({
      message: "Erro ao buscar os pets",
      error: error.message,
    });
  }
};

exports.getPetById = async (req, res) => {
  try {
    const pet = await petService.getPetById(req.params.id);
    if (pet) {
      res.json(pet);
    } else {
      res.status(404).send("Pet não encontrado");
    }
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar o pet",
      error: error.message,
    });
  }
};
exports.getPetByUserId = async (req, res) => {
  try {
    const pets = await petService.getPetsByUserId(req.user._id);
    res.json(pets);
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar os pets do usuário",
      error: error.message,
    });
  }
};
exports.createPet = async (req, res) => {
  try {
    const { especie, nome, raca, idade, sexo, descricao } = req.body;
    const imagens = req.files.map((file) => file.filename);
    const novoPet = await petService.createPet({
      especie,
      nome,
      raca,
      idade,
      sexo,
      descricao,
      imagens,
      usuario: req.user._id,
    });
    res.status(201).json({
      message: "Pet cadastrado com sucesso",
      data: novoPet,
    });
  } catch (error) {
    res.status(500).json({
      message: "Erro ao cadastrar o pet",
      error: error.message,
    });
  }
};
exports.updatePet = async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);

    if (!pet) {
      return res.status(404).send("Pet não encontrado");
    }

    if (pet.usuario.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .send("Você não tem permissão para atualizar este pet");
    }
    const petAtualizado = await petService.updatePet(req.params.id, req.body);
    res.json({
      message: "Pet atualizado com sucesso",
      data: petAtualizado,
    });
  } catch (error) {
    res.status(500).json({
      message: "Erro ao atualizar o pet",
      error: error.message,
    });
  }
};

exports.deletePetById = async (req, res) => {
  try {
    const pet = await petService.deletePetById(req.params.id);
    if (pet) {
      res.json({
        message: "Pet deletado com sucesso",
        data: pet,
      });
    } else {
      res.status(404).send("Pet não encontrado");
    }
  } catch (error) {
    res.status(500).json({
      message: "Erro ao deletar o pet",
      error: error.message,
    });
  }
};
