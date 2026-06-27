const db = require('../config/database');

exports.criarCard = async (req, res) => {
    try {
        const {
            nome,
            codigo,
            jogo,
            set_name,
            raridade
        } = req.body;

        const [result] = await db.execute(`
            INSERT INTO card (
                nome,
                codigo,
                jogo,
                set_name,
                raridade
            )
            VALUES (?, ?, ?, ?, ?)
        `, [
            nome,
            codigo,
            jogo,
            set_name,
            raridade
        ]);

        res.status(201).json({
            mensagem: 'Carta cadastrada com sucesso',
            id_card: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: 'Erro ao cadastrar carta'
        });
    }
};

exports.listarCards = async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT *
            FROM card
            ORDER BY nome
        `);

        res.json(rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: 'Erro ao listar cartas'
        });
    }
};