const express = require('express');
const router = express.Router();

const historicoPrecoController = require('../controllers/historicoPrecoController');

router.post('/', historicoPrecoController.criarHistoricoPreco);
router.get('/:id_card', historicoPrecoController.listarHistoricoPreco);

module.exports = router;