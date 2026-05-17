const mongoose = require('mongoose');

const adoptionRequestSchema = new mongoose.Schema(
  {
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pet',
      required: true,
    },
    requesterNome: {
      type: String,
      required: true,
    },
    requesterWhatsapp: {
      type: String,
    },
    mensagem: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AdoptionRequest', adoptionRequestSchema);
