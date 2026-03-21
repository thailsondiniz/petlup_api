const express = require("express");
const router = express.Router();
const { racasCachorro, racasGato } = require("../models/enum");

// rota para pegar raças
router.get("/racas", (req, res) => {
  res.json({
    cachorro: racasCachorro,
    gato: racasGato,
  });
});

module.exports = router;