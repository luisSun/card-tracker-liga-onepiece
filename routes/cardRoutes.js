const express = require('express');
const router = express.Router();

const cardController = require('../controllers/cardController');

//router.post('/', cardController.criarCard);
router.get('/', cardController.listarCards);

module.exports = router;