const Pet = require("./../models/pet");
const { uploadToCloudinary, deleteFromCloudinary, extractPublicIdFromUrl } = require("./cloudinaryService");

// Lock em memória para impedir requisições simultâneas (duplo clique / oscilação de rede) do mesmo usuário
const activeUserCreations = new Map();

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
    const { especie, nome, raca, idade, sexo, estado, cidade, descricao } = body;

    if (
      !especie ||
      !nome ||
      !raca ||
      !sexo ||
      !estado ||
      !cidade ||
      !files ||
      files.length === 0
    ) {
      const err = new Error(
        "Campos obrigatórios ausentes: especie, nome, raca, sexo, estado, cidade e pelo menos uma imagem são necessários.",
      );
      err.statusCode = 400;
      throw err;
    }

    const userIdStr = userId.toString();

    // 1. In-flight Lock: impede múltiplos envios simultâneos (duplo clique / requisições paralelas)
    const activeLockTime = activeUserCreations.get(userIdStr);
    if (activeLockTime && Date.now() - activeLockTime < 60000) {
      const err = new Error("Já existe um cadastro de pet em processamento para sua conta. Por favor, aguarde a conclusão.");
      err.statusCode = 429;
      throw err;
    }

    // 2. Trava anti-duplicidade no banco: impede cadastro idêntico recente (últimos 90 segundos)
    const duplicateWindowMs = 90 * 1000;
    const sanitizedNome = String(nome).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const recentDuplicate = await Pet.findOne({
      usuario: userId,
      nome: { $regex: new RegExp(`^${sanitizedNome}$`, "i") },
      especie: especie,
      createdAt: { $gte: new Date(Date.now() - duplicateWindowMs) },
    });

    if (recentDuplicate) {
      const err = new Error(
        "Este pet já foi cadastrado recentemente! Se houve alguma oscilação de conexão, fique tranquilo pois o cadastro já foi recebido com sucesso.",
      );
      err.statusCode = 409;
      err.duplicatePet = recentDuplicate;
      throw err;
    }

    // Registra o lock do usuário durante o upload e salvamento
    activeUserCreations.set(userIdStr, Date.now());

    try {
      // Faz upload das imagens para o Cloudinary
      const uploadPromises = files.map((file) => uploadToCloudinary(file.buffer, "petlup/pets"));
      const uploadResults = await Promise.all(uploadPromises);
      const imagens = uploadResults.map((result) => result.secure_url);

      const novoPet = new Pet({
        especie,
        nome: String(nome).trim(),
        raca,
        idade,
        sexo,
        estado,
        cidade,
        descricao,
        imagens,
        usuario: userId,
      });
      await novoPet.save();
      return novoPet;
    } catch (error) {
      const err = new Error(error.message || "Erro ao processar criação do pet");
      err.statusCode = error.statusCode || 500;
      throw err;
    } finally {
      // Libera o lock
      activeUserCreations.delete(userIdStr);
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

      // Deletar as imagens removidas do Cloudinary
      const imagensRemovidas = pet.imagens.filter((img) => !imagensBase.includes(img));
      for (const imgUrl of imagensRemovidas) {
        const publicId = extractPublicIdFromUrl(imgUrl);
        if (publicId) {
          await deleteFromCloudinary(publicId);
        }
      }

      // Fazer upload das novas imagens para o Cloudinary, se houver
      let novasImagens = [];
      if (files && files.length > 0) {
        const uploadPromises = files.map((file) => uploadToCloudinary(file.buffer, "petlup/pets"));
        const uploadResults = await Promise.all(uploadPromises);
        novasImagens = uploadResults.map((result) => result.secure_url);
      }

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
      const pet = await Pet.findById(id);
      if (!pet) {
        return null;
      }

      // Deleta as imagens associadas no Cloudinary
      if (pet.imagens && pet.imagens.length > 0) {
        for (const imgUrl of pet.imagens) {
          const publicId = extractPublicIdFromUrl(imgUrl);
          if (publicId) {
            await deleteFromCloudinary(publicId);
          }
        }
      }

      const petDeletado = await Pet.findByIdAndDelete(id);
      return petDeletado;
    } catch (error) {
      throw new Error("Erro ao deletar o pet: " + error.message);
    }
  }

}

module.exports = new PetService();
