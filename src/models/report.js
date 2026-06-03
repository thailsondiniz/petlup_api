const mongoose = require("mongoose");
const reportSchema = mongoose.Schema(
  {
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pet",
      required: true,
      index:true,
    },
    nome: {
        type: String,
        trim: true,
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        index:true,
    },
    motivo: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    descricao: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pendente", "resolvida", "descartada"],
      default: "pendente",
      index: true,
    },
    resolucao: {
        type: String,
        default: null
    }
  },
  {
    collection: "reports",
    timestamps: true,
  },
);

const Report = mongoose.model("Report", reportSchema);

module.exports = Report;
