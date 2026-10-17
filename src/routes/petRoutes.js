const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { adminOnly, checkPetOwnershipOrAdmin } = require('../middleware/authAdmin');
const upload = require('../middleware/upload');
const { createPetLimiter } = require('../middleware/rateLimiter');
const { getAllPets, getPetById, deletePetById, getPetByUserId, createPet, updatePet, getMyPets, getPetsByLocation, getPublicStats, sharePetPreview } = require('../controllers/petController');

// Requisição da lista de pets
router.get('/', getAllPets);
// Get pets por localização
router.post('/mylocation', getPetsByLocation);
// Criar novo pet (protegido por auth, rate limit e upload)
router.post('/', protect, createPetLimiter, upload.array('imagens', 3), createPet);
//buscar pets do usuario 
router.get('/user/:id', getPetByUserId);
// Buscar meus pets
router.get('/my', protect, getMyPets);
// Buscar estatísticas públicas de adoção
router.get('/stats/public', getPublicStats);
// Rota de compartilhamento com Open Graph (WhatsApp, redes sociais)
router.get('/:id/share', sharePetPreview);
// Buscar pet por ID
router.get('/:id', getPetById);
// Atualizar pet
router.patch('/:id', protect, upload.array('imagens', 3), updatePet);
// Deletar pet por ID
router.delete('/:id', protect, checkPetOwnershipOrAdmin, deletePetById);

module.exports = router;

