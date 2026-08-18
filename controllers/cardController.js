const db = require('../config/database');

exports.importarCard = async (req, res) => {
    try {
        const {
            nome,
            codigo,
            jogo,
            set_name,
            raridade,
            imagem
        } = req.body;

        const [result] = await db.execute(`
            INSERT INTO card (
                nome,
                codigo,
                jogo,
                set_name,
                raridade,
                imagem
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `, [
            nome,
            codigo,
            jogo,
            set_name,
            raridade,
            imagem
        ]);

        res.status(201).json({
            mensagem: 'Carta importada com sucesso',
            id_card: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: 'Erro ao importar carta'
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
    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: 'Erro ao listar cartas'
        });
    }
};