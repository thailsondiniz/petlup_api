const express = require('express');
const router = express.Router();
const Pet = require('../models/pet');
const { protect } = require('../middleware/auth');
const path = require('path');
const multer = require('multer');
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
//buscar pets do usuario (deve vir ANTES de /:id)
router.get('/meus', protect, getPetByUserId);
// Buscar pet por ID
router.get('/:id', getPetById);
// Atualizar pet
router.put('/:id', protect, updatePet);
// Deletar pet por ID
router.delete('/:id', protect, deletePetById);


module.exports = router;
