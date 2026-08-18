const express = require('express');
const router = express.Router();

const onePieceController = require('../controllers/onePieceController');

console.log(onePieceController);

router.get('/cards', onePieceController.buscarCarta);

module.exports = router;