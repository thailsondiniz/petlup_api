const ReportService = require('../services/reportService');
const Pet = require('../models/pet');
const Report = require('../models/report');

exports.getAllReports = async (req, res) =>{
    try {
        const reports = await ReportService.getAllReports(100); // Increased limit to 100 for more visibility in admin
        res.status(200).json({
            message: "Denúncias encontradas com sucesso",
            dataReports: reports
        });
    } catch (error) {
        res.status(500).json({
            message: "Erro ao buscar as denúncias",
            error: error.message
        })
    }
}

exports.getReportById = async (req, res) =>{
    try {
        const report = await ReportService.getReportById(req.params.id);
        if(report){
            res.json(report);
        }else{
            res.status(404).send('Denúncia não encontrada');
        }
    } catch (error) {
        res.status(500).json({
            message: 'Erro ao buscar a denúncia',
            error: error.message
        })
    }
}

exports.createReport = async (req, res) =>{
    try {
        const newReport = await ReportService.createReport(req.body);
        res.status(201).json({
            message: "Denúncia cadastrada com sucesso",
            data: newReport
        });
    } catch (error) {
        res.status(500).json({
            message: "Erro ao cadastrar uma denúncia",
            error: error.message
        })
    }
}

exports.getDashboardStats = async (req, res) => {
    try {
        const totalPets = await Pet.countDocuments();
        const availablePets = await Pet.countDocuments({ status: true });
        const adoptedPets = await Pet.countDocuments({ status: false });
        const totalReports = await Report.countDocuments();
        res.status(200).json({
            message: "Métricas obtidas com sucesso",
            data: {
                totalPets,
                availablePets,
                adoptedPets,
                totalReports
            }
        });
    } catch (error) {
        res.status(500).json({
            message: "Erro ao buscar métricas do dashboard",
            error: error.message
        });
    }
};

exports.updateReportStatus = async (req, res) => {
    try {
        const updatedReport = await ReportService.updateReportStatus(req.params.id, req.body);
        res.status(200).json({
            message: "Status da denúncia atualizado com sucesso",
            data: updatedReport
        });
    } catch (error) {
        res.status(500).json({
            message: "Erro ao atualizar o status da denúncia",
            error: error.message
        })
    }
};