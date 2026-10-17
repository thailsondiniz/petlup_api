const petService = require("../services/petService");
const Pet = require("../models/pet");

exports.getAllPets = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sort = req.query.sort || "recent";
    const status = req.query.status;
    const pets = await petService.getAllPets(page, limit, sort, status);
    res.status(200).json({
      message: "Pets encontrados com sucesso",
      data: pets,
    });
  } catch (error) {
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

// exports.getAvaiableOldPets = async (req, res) => {
//   try {
//     const limit = parseInt(req.query.limit) || 8;
//     const pets = await petService.getAvaiableOldPets(limit);
//     res.status(200).json({
//       message: "Pets disponíveis encontrados com sucesso",
//       data: pets,
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: "Erro ao buscar os pets disponíveis",
//       error: error.message,
//     });
//   }
// };
exports.getPetByUserId = async (req, res) => {
  try {
    const pets = await petService.getPetsByUserId(req.params.id);
    res.json(pets);
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar os pets do usuário",
      error: error.message,
    });
  }
};

exports.getMyPets = async (req, res) => {
  try {
    const pets = await petService.getMyPets(req.user._id);
    res.json(pets);
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar os meus pets",
      error: error.message,
    });
  }
};
exports.getPetsByLocation = async (req, res) => {
  try {
    const { estado, cidade, page, limit } = req.body.body || req.body;
    const pageNum = parseInt(page || req.query.page) || 1;
    const limitNum = parseInt(limit || req.query.limit) || 10;
    
    const result = await petService.getPetsByLocation(
      estado,
      cidade,
      pageNum,
      limitNum
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar pets por localização",
      error: error.message
    })
  }
}
exports.createPet = async (req, res) => {
  try {
    const novoPet = await petService.createPet({
      body: req.body,
      files: req.files,
      userId: req.user._id,
    });
    res.status(201).json({
      message: "Pet cadastrado com sucesso",
      data: novoPet,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      message: error.message || "Erro ao cadastrar o pet",
      error: error.message,
    });
  }
};
exports.updatePet = async (req, res) => {
  try {
    const petAtualizado = await petService.updatePet(
      req.params.id,
      req.user._id,
      req.body,
      req.files,
    );
    res.json({
      message: "Pet atualizado com sucesso",
      data: petAtualizado,
    });
  } catch (error) {
    if (error.message === "NOT_FOUND") {
      return res.status(404).send("Pet não encontrado");
    }

    if (error.message === "FORBIDDEN") {
      return res
        .status(403)
        .send("Usuário não autorizado a atualizar este pet");
    }

    if (error.message === "IMAGENS_OBRIGATORIAS") {
      return res
        .status(400)
        .json({ message: "O pet precisa ter pelo menos uma foto." });
    }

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

exports.getPublicStats = async (req, res) => {
  try {
    const adoptedCount = await Pet.countDocuments({ status: false });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const adoptedTodayCount = await Pet.countDocuments({
      status: false,
      updatedAt: { $gte: startOfToday }
    });

    res.status(200).json({
      message: "Estatísticas obtidas com sucesso",
      adoptedCount,
      adoptedTodayCount
    });
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar estatísticas",
      error: error.message
    });
  }
};
