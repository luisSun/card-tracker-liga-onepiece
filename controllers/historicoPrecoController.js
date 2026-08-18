const db = require('../config/database');

// POST /historico-preco
exports.criarHistoricoPreco = async (req, res) => {
    try {
        const {
            id_card,
            preco_min,
            preco_medio,
            preco_max
        } = req.body;

        const [result] = await db.execute(`
            INSERT INTO historico_preco (
                id_card,
                preco_min,
                preco_medio,
                preco_max
            )
            VALUES (?, ?, ?, ?)
        `, [
            id_card,
            preco_min,
            preco_medio,
            preco_max
        ]);

        res.status(201).json({
            mensagem: 'Histórico de preço cadastrado com sucesso',
            id_historico_preco: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: 'Erro ao cadastrar histórico de preço'
        });
    }
};

// GET /historico-preco/:id_card
exports.listarHistoricoPreco = async (req, res) => {
    try {
        const { id_card } = req.params;

        const [rows] = await db.execute(`
            SELECT
                id_historico_preco,
                id_card,
                preco_min,
                preco_medio,
                preco_max,
                data_coleta
            FROM historico_preco
            WHERE id_card = ?
            ORDER BY data_coleta DESC
        `, [id_card]);

        res.status(200).json(rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: 'Erro ao listar histórico de preços'
        });
    }
};