const Report = require("../models/report");
const Pet = require("../models/Pet");
const mongoose = require("mongoose");

class ReportService {
  async getAllReports(limit) {
    try {
      const reports = await Report.find()
        .populate("Pet")
        .sort({ createdAt: -1 })
        .limit(limit || 50);
      return reports;
    } catch (error) {
      throw new Error("Erro ao buscar denúncias: " + error.message);
    }
  }

  async getReportById(id) {
    try {
      const reports = await Report.findById(id);
      return reports;
    } catch (error) {
      throw new Error("Erro ao buscar a denúncia: " + error.message);
    }
  }

  async createReport(body) {
    try {
      const { pet, email, motivo, nome } = body;

      if (!pet || !email || !motivo) {
        throw new Error("Campos obrigatórios ausentes");
      }

      if (!mongoose.Types.ObjectId.isValid(pet)) {
        throw new Error("Pet inválido");
      }

      const petExists = await Pet.findById(pet);

      if (!petExists) {
        throw new Error("Pet não encontrado");
      }

      const reportExists = await Report.findOne({
        pet,
        email: email.toLowerCase(),
      });

      if (reportExists) {
        throw new Error("Você já denunciou este anúncio");
      }

      const newReport = new Report({
        pet,
        nome,
        email,
        motivo,
      });

      await newReport.save();
      return newReport;
    } catch (error) {
      throw new Error("Erro ao criar denúncia: " + error.message);
    }
  }
}

module.exports = new ReportService();