const express = require('express');
const router = express.Router();
const Pet = require('../models/pet');
const { protect } = require('../middleware/auth');
const path = require('path');
const multer = require('multer');
const { racasCachorro, racasGato } = require("../models/enum");
const { getAllPets, getPetById, deletePetById, getPetByUserId, createPet, updatePet } = require('../controllers/petController');


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname); // pega .jpg, .png, etc.
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, filename);
  },
});

const upload = multer({ storage });
// Requisição da lista de pets
router.get('/', getAllPets);

// Criar novo pet
router.post('/', protect, upload.array('imagens', 3), createPet);

//buscar pets do usuario
router.get('/meus', protect, getPetByUserId);


// Atualizar pet
router.put('/:id', protect, updatePet);
// router.put('/:id', protect, async (req, res) => {
//   try {
//     const pet = await Pet.findById(req.params.id);

//     if (!pet) {
//       return res.status(404).send('Pet não encontrado');
//     }

//     if (pet.usuario.toString() !== req.user._id.toString()) {
//       return res.status(403).send('Você não tem permissão para atualizar este pet');
//     }

//     const petAtualizado = await Pet.findByIdAndUpdate(req.params.id, req.body, { new: true });
//     res.json(petAtualizado);
//   } catch (error) {
//     res.status(500).send('Erro ao atualizar o pet');
//   }
// });

// Deletar pet por ID
router.delete('/:id', protect, deletePetById);
// Buscar pet por ID
router.get('/:id', getPetById);


module.exports = router;
