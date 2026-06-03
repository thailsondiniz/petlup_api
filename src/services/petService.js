const Pet = require("./../models/pet");

class PetService {
  async getAllPets(page, limit, sort, status) {
    try {
      const skip = (page - 1) * limit;
      let sortOption = {};

      if (sort === "recent") {
        sortOption = { createdAt: -1 };
      }

      if (sort === "old") {
        sortOption = { createdAt: 1 };
      }

      const filters = {};

      if (status !== undefined) {
        filters.status = status === "true";
      }

      const pets = await Pet.find(filters)
        .sort(sortOption)
        .skip(skip)
        .limit(limit);
      const total = await Pet.countDocuments(filters);
      return {
        pets,
        total,
        page,
        pages: Math.ceil(total / limit),
      };
    } catch (error) {
      throw new Error("Erro ao buscar os pets: " + error.message);
    }
  }

  async getPetById(id) {
    try {
      const pet = await Pet.findById(id);
      return pet;
    } catch (error) {
      throw new Error("Erro ao buscar o pet: " + error.message);
    }
  }
  // async getAvaiableOldPets(limit) {
  //   try {
  //     const pets = await Pet.find({ status: true })
  //       .sort({ createdAt: 1 })
  //       .limit(limit);
  //     return pets;
  //   } catch (error) {
  //     throw new Error("Erro ao buscar os pets disponíveis: " + error.message);
  //   }
  // }

  async getPetsByUserId(userId) {
    try {
      const pets = await Pet.find({ usuario: userId });
      return pets;
    } catch (error) {
      throw new Error("Erro ao buscar os pets do usuário: " + error.message);
    }
  }

  async getMyPets(userId) {
    try {
      const pets = await Pet.find({ usuario: userId });
      return pets;
    } catch (error) {
      throw new Error("Erro ao buscar os meus pets: " + error.message);
    }
  }

  async getPetsByLocation(estado, cidade, page = 1, limit = 10){
    try {
      const skip = (page - 1) * limit;
      const query = {};
      if (estado) query.estado = estado;
      if (cidade) query.cidade = cidade;

      const pets = await Pet.find(query)
        .skip(skip)
        .limit(limit);
      const total = await Pet.countDocuments(query);
      return {
        pets,
        total,
        page,
        pages: Math.ceil(total / limit),
      };
    } catch (error) {
      throw new Error("Erro ao buscar pets: " + error.message);
    }
  }

  async createPet({ body, files, userId }) {
    try {
      const { especie, nome, raca, idade, sexo, descricao } = body;
      const imagens = files?.map((file) => file.filename) || [];

      if (
        !especie ||
        !nome ||
        !raca ||
        !sexo ||
        !body.estado ||
        !body.cidade ||
        imagens.length === 0
      ) {
        throw new Error(
          "Campos obrigatórios ausentes: especie, nome, raca, sexo, estado, cidade e pelo menos uma imagem são necessários.",
        );
      }

      const novoPet = new Pet({
        especie,
        nome,
        raca,
        idade,
        sexo,
        estado: body.estado,
        cidade: body.cidade,
        descricao,
        imagens,
        usuario: userId,
      });
      await novoPet.save();
      return novoPet;
    } catch (error) {
      throw new Error("Erro ao criar o pet: " + error.message);
    }
  }
  async updatePet(id, userId, petData, files) {
    try {
      const pet = await Pet.findById(id);
      if (!pet) {
        throw new Error("NOT_FOUND");
      }
      if (pet.usuario.toString() !== userId.toString()) {
        throw new Error("FORBIDDEN");
      }

      const updateData = {
        nome: petData.nome || pet.nome,
        especie: petData.especie || pet.especie,
        raca: petData.raca || pet.raca,
        idade: petData.idade || pet.idade,
        estado: petData.estado || pet.estado,
        cidade: petData.cidade || pet.cidade,
        sexo: petData.sexo || pet.sexo,
        descricao:
          petData.descricao !== undefined ? petData.descricao : pet.descricao,
        status: petData.status !== undefined ? petData.status : pet.status,
      };

      // Calcular o array final de imagens
      let imagensBase = pet.imagens;
      if (petData.imagensAManter !== undefined) {
        imagensBase = JSON.parse(petData.imagensAManter);
      }
      const novasImagens = files?.map((file) => file.filename) || [];
      const imagensFinal = [...imagensBase, ...novasImagens];

      if (imagensFinal.length === 0) {
        throw new Error("IMAGENS_OBRIGATORIAS");
      }

      updateData.imagens = imagensFinal;

      const petAtualizado = await Pet.findByIdAndUpdate(id, updateData, {
        new: true,
      });
      return petAtualizado;
    } catch (error) {
      throw error;
    }
  }
  async deletePetById(id) {
    try {
      const pet = await Pet.findByIdAndDelete(id);
      return pet;
    } catch (error) {
      throw new Error("Erro ao deletar o pet: " + error.message);
    }
  }
}

module.exports = new PetService();
