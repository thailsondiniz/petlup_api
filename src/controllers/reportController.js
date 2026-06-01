const ReportService = require('../services/reportService');

exports.getAllReports = async (req, res) =>{
    try {
        const reports = await ReportService.getAllReports(10);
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
            res.status(404).send('Denúncia não encontrado');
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
        const newReport = await ReportService.createReport({
            body: req.body
        });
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