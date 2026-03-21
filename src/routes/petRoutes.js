const express = require('express');
const router = express.Router();
const Pet = require('../models/pet');
const { protect } = require('../middleware/auth');
const path = require('path');
const multer = require('multer');
const { racasCachorro, racasGato } = require("../models/enum");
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
router.get('/', async (req, res) => {
  try {
    const limite = parseInt(req.query.limit) || 0;
    const pets = await Pet.find().limit(limite);
    res.status(200).send(pets);
  } catch (error) {
    res.status(500).send('Erro ao buscar os pets');
  }
});


// Criar novo pet
router.post('/', protect,upload.array('imagens', 3), async (req, res) => {
  const imagens = req.files.map(file => file.filename);
  try {
    const novoPet = new Pet({
      especie: req.body.especie,
      nome: req.body.nome,
      raca: req.body.raca,
      idade: req.body.idade,
      sexo: req.body.sexo,
      descricao: req.body.descricao,
      imagens: imagens, 
      usuario: req.user._id
    });

    await novoPet.save();
    res.status(201).send('Pet cadastrado com sucesso!');
  } catch (error) {
    res.status(500).send('Erro ao cadastrar o pet');
  }
});
//buscar pets do usuario
router.get('/meus', protect, async (req, res)=>{
  try {
    console.log('Usuário autenticado:', req.user);
    const pets = await Pet.find({ usuario: req.user._id }).sort({ createdAt: -1 });
    res.json(pets);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar os seus pets', detalhes: error.message });
  }
})

// Atualizar pet
router.put('/:id', protect, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);

    if (!pet) {
      return res.status(404).send('Pet não encontrado');
    }

    if (pet.usuario.toString() !== req.user._id.toString()) {
      return res.status(403).send('Você não tem permissão para atualizar este pet');
    }

    const petAtualizado = await Pet.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(petAtualizado);
  } catch (error) {
    res.status(500).send('Erro ao atualizar o pet');
  }
});

// Deletar pet
router.delete('/:id', protect, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);

    if (!pet) {
      return res.status(404).send('Pet não encontrado');
    }

    if (pet.usuario.toString() !== req.user._id.toString()) {
      return res.status(403).send('Você não tem permissão para deletar este pet');
    }

    await pet.remove();
    res.send(`Pet com id ${req.params.id} excluído com sucesso`);
  } catch (error) {
    res.status(500).send('Erro ao excluir o pet');
  }
});
// Requisição do pet por ID
router.get('/:id', async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (pet) {
      res.json(pet);
    } else {
      res.status(404).send('Pet não encontrado');
    }
  } catch (error) {
    res.status(500).send('Erro ao buscar o pet');
  }
});


module.exports = router;
