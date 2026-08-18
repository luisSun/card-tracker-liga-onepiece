const axios = require('axios');

exports.buscarCarta = async (req, res) => {
    try {

        const { codigo } = req.query;

        const response = await axios.get(
            `https://optcgapi.com/api/cards/${codigo}`
        );

        res.json(response.data);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: 'Erro ao buscar carta'
        });
    }
};