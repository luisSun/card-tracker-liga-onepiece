const express = require('express');
const router = express.Router();

const compraController = require('../controllers/compraController');

router.post('/', compraController.criarCompra);
router.get('/', compraController.listarCompras);
router.get('/analise', compraController.analisarCompras);

module.exports = router;