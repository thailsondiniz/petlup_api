const Pet = require('./../models/pet');

class PetService {
    async getAllPets(limit) {
        try {
            const pets = await Pet.find().limit(limit);
            return pets;
        } catch (error) {
            throw new Error('Erro ao buscar os pets: ' + error.message);
        }
    }

    async getPetById(id){
        try {
            const pet = await Pet.findById({_id: id});
            return pet;
        } catch (error) {
            throw new Error('Erro ao buscar o pet: ' + error.message);
        }
    }
    async getPetsByUserId(userId) {
        try {
            const pets = await Pet.find({ usuario: userId });
            return pets;
        } catch (error) {
            throw new Error('Erro ao buscar os pets do usuário: ' + error.message);
        }
    }
    async createPet(petData){
        try {
            const novoPet = new Pet(petData);
            await novoPet.save();
            return novoPet;
        } catch (error) {
            throw new Error('Erro ao criar o pet: ' + error.message);
        }
    }
    async updatePet(id, petData){
        try {
            const petAtualizado = await Pet.findByIdAndUpdate(id, petData, { new: true });
            return petAtualizado;
        } catch (error) {
            throw new Error('Erro ao atualizar o pet: ' + error.message);
        }
    }
    async deletePetById(id){
        try {
            const pet = await Pet.findByIdAndDelete(id);
            return pet;
        } catch (error) {
            throw new Error('Erro ao deletar o pet: ' + error.message);
        }
    }

    
}


module.exports = new PetService();