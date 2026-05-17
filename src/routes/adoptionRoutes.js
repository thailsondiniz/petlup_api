const express = require('express');
const router = express.Router();
const { requestContact } = require('../controllers/adoptionController');

// POST /api/adoptions/contact/:petId
// Valida, registra o interesse e retorna o link do WhatsApp gerado no servidor
router.post('/contact/:petId', requestContact);

module.exports = router;
