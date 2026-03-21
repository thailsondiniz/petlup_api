const mongoose = require('mongoose');
const { todasRacas } = require("../models/enum");
const petSchema = new mongoose.Schema(
  {
    especie: { type: String, enum: ['Cachorro', 'Gato'] },
    nome: String,
    raca: { type: String, enum: todasRacas, required: true },
    idade: String,
    sexo: { type: String, enum: ['Macho', 'Femea'] },
    descricao: String,
    imagens: [{ type: String }],
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: true
    },
    status: { type: Boolean, default: true }
  },
  { collection: "petsLista",
    timestamps: true
   }
);

const Pet = mongoose.model("Pet", petSchema);

module.exports = Pet;
