const mongoose = require("mongoose");
const { todasRacas } = require("../models/enum");
const petSchema = new mongoose.Schema(
  {
    especie: { type: String, enum: ["Cachorro", "Gato"], required: true },
    nome: { type: String, required: true },
    raca: { type: String, enum: todasRacas, required: true },
    idade: { type: String, required: true },
    sexo: { type: String, enum: ["Macho", "Femea"], required: true },
    descricao: { type: String },
    cidade: { type: String, required: true },
    estado: { type: String, required: true },
    imagens: [{ type: String, required: true }],
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    status: { type: Boolean, default: true },
  },
  { collection: "petsLista", timestamps: true },
);

petSchema.index({ estado: 1, cidade: 1 });
petSchema.index({ usuario: 1 });
petSchema.index({ status: 1 });
petSchema.index({ createdAt: -1 });

const Pet = mongoose.model("Pet", petSchema);

module.exports = Pet;
