const db = require('../config/database');

exports.criarCompra = async (req, res) => {
    try {
        const {
            id_card,
            pedido,
            loja,
            quantidade,
            preco_unitario,
            preco_mercado_min,
            preco_mercado_medio,
            preco_mercado_max,
            data_compra
        } = req.body;

        const sql = `
            INSERT INTO compra (
                id_card,
                pedido,
                loja,
                quantidade,
                preco_unitario,
                preco_mercado_min,
                preco_mercado_medio,
                preco_mercado_max,
                data_compra
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [result] = await db.execute(sql, [
            id_card,
            pedido,
            loja,
            quantidade,
            preco_unitario,
            preco_mercado_min,
            preco_mercado_medio,
            preco_mercado_max,
            data_compra
        ]);

        res.status(201).json({
            mensagem: 'Compra cadastrada com sucesso',
            id_compra: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: 'Erro ao cadastrar compra'
        });
    }
};

// GET /compras
exports.listarCompras = async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT
                cp.id_compra,
                cp.id_card,
                c.nome,
                c.codigo,
                cp.pedido,
                cp.loja,
                cp.quantidade,
                cp.preco_unitario,
                cp.preco_mercado_min,
                cp.preco_mercado_medio,
                cp.preco_mercado_max,
                cp.data_compra,

                CASE
                    WHEN cp.preco_unitario > cp.preco_mercado_medio
                        THEN 'Pagou acima do mercado'
                    WHEN cp.preco_unitario < cp.preco_mercado_medio
                        THEN 'Pagou abaixo do mercado'
                    ELSE 'Preço igual ao mercado'
                END AS status_compra

            FROM cards.compra cp
            LEFT JOIN cards.card c
                ON c.id_card = cp.id_card

            ORDER BY cp.data_compra DESC
        `);

        res.status(200).json(rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: 'Erro ao listar compras'
        });
    }
};

exports.analisarCompras = async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT
                c.nome,
                c.codigo,
                cp.preco_unitario AS preco_pago,
                cp.preco_mercado_medio AS preco_mercado,

                ROUND(
                    ((cp.preco_unitario - cp.preco_mercado_medio)
                    / cp.preco_mercado_medio) * 100,
                    2
                ) AS diferenca_percentual,

                CASE
                    WHEN cp.preco_unitario > cp.preco_mercado_medio
                        THEN '🔴 Pagou acima do mercado'
                    WHEN cp.preco_unitario < cp.preco_mercado_medio
                        THEN '🟢 Pagou abaixo do mercado'
                    ELSE '🟡 Preço igual ao mercado'
                END AS status

            FROM cards.compra cp
            LEFT JOIN cards.card c
                ON c.id_card = cp.id_card

            ORDER BY cp.data_compra DESC
        `);

        res.status(200).json(rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: 'Erro ao analisar compras'
        });
    }
};