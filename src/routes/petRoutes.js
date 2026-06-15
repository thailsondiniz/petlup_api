const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { adminOnly, checkPetOwnershipOrAdmin } = require('../middleware/authAdmin');
const path = require('path');
const multer = require('multer');
const { getAllPets, getPetById, deletePetById, getPetByUserId, createPet, updatePet, getMyPets, getPetsByLocation, getPublicStats } = require('../controllers/petController');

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
// Get pets antigos disponíveis
// router.get('/old', getAvaiableOldPets);
// Get pets por localização
router.post('/mylocation', getPetsByLocation);
// Criar novo pet
router.post('/', protect, upload.array('imagens', 3), createPet);
//buscar pets do usuario 
router.get('/user/:id', getPetByUserId);
// Buscar meus pets
router.get('/my', protect, getMyPets);
// Buscar estatísticas públicas de adoção
router.get('/stats/public', getPublicStats);
// Buscar pet por ID
router.get('/:id', getPetById);
// Atualizar pet
router.patch('/:id', protect, upload.array('imagens', 3), updatePet);
// Deletar pet por ID
router.delete('/:id', protect, checkPetOwnershipOrAdmin, deletePetById);


module.exports = router;
