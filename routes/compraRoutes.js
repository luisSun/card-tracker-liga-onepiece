const express = require('express');
const router = express.Router();

const compraController = require('../controllers/compraController');

router.post('/importar', compraController.importarCompras);
router.get('/', compraController.listarCompras);
router.get('/analise', compraController.analisarCompras);
router.get('/portfolio', compraController.portfolio);
router.get('/dashboard', compraController.dashboard);

module.exports = router;