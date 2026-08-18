const db = require('../config/database');

exports.importarCompras = async (req, res) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const { pedido, loja, data_compra, itens } = req.body;

        for (const item of itens) {

            // procura a carta pelo código
            const [cards] = await connection.execute(
                "SELECT id_card FROM card WHERE codigo = ?",
                [item.codigo]
            );

            if (cards.length === 0) {
                console.log(`Carta não encontrada: ${item.codigo}`);
                continue;
            }

            const id_card = cards[0].id_card;

            await connection.execute(`
                INSERT INTO compra (
                    id_card,
                    pedido,
                    loja,
                    quantidade,
                    preco_unitario,
                    data_compra
                )
                VALUES (?,?,?,?,?,?)
            `, [
                id_card,
                pedido,
                loja,
                item.quantidade,
                item.preco_unitario,
                data_compra
            ]);
        }

        await connection.commit();

        res.json({
            sucesso: true,
            mensagem: "Compras importadas."
        });

    } catch (err) {

        await connection.rollback();

        console.error(err);

        res.status(500).json({
            erro: err.message
        });

    } finally {

        connection.release();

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

exports.portfolio = async (req, res) => {
    try {

        const [rows] = await db.execute(`
            SELECT
                c.id_card,
                c.nome,
                c.codigo,

                SUM(cp.quantidade) AS quantidade,

                ROUND(
                    SUM(cp.quantidade * cp.preco_unitario) /
                    SUM(cp.quantidade),
                    2
                ) AS preco_medio_pago,

                ROUND(
                    SUM(cp.quantidade * cp.preco_unitario),
                    2
                ) AS valor_investido,

                hp.preco_medio AS preco_atual,

                ROUND(
                    SUM(cp.quantidade) * hp.preco_medio,
                    2
                ) AS valor_atual,

                ROUND(
                    (SUM(cp.quantidade) * hp.preco_medio)
                    -
                    SUM(cp.quantidade * cp.preco_unitario),
                    2
                ) AS lucro_prejuizo,

                ROUND(
                    (
                        (
                            (SUM(cp.quantidade) * hp.preco_medio)
                            -
                            SUM(cp.quantidade * cp.preco_unitario)
                        )
                        /
                        SUM(cp.quantidade * cp.preco_unitario)
                    ) * 100,
                    2
                ) AS rentabilidade_percentual

            FROM cards.compra cp

            INNER JOIN cards.card c
                ON c.id_card = cp.id_card

            INNER JOIN (
                SELECT
                    hp1.id_card,
                    hp1.preco_medio
                FROM cards.historico_preco hp1
                INNER JOIN (
                    SELECT
                        id_card,
                        MAX(data_coleta) AS ultima_data
                    FROM cards.historico_preco
                    GROUP BY id_card
                ) hp2
                ON hp1.id_card = hp2.id_card
                AND hp1.data_coleta = hp2.ultima_data
            ) hp
                ON hp.id_card = c.id_card

            GROUP BY
                c.id_card,
                c.nome,
                c.codigo,
                hp.preco_medio

            ORDER BY lucro_prejuizo DESC
        `);

        res.status(200).json(rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: 'Erro ao gerar portfolio'
        });
    }
};

exports.dashboard = async (req, res) => {
    try {

        const [rows] = await db.execute(`
            SELECT
                SUM(cp.quantidade) AS total_cartas,

                COUNT(DISTINCT cp.id_card) AS total_tipos_cartas,

                ROUND(
                    SUM(cp.quantidade * cp.preco_unitario),
                    2
                ) AS total_investido,

                ROUND(
                    SUM(cp.quantidade * hp.preco_medio),
                    2
                ) AS valor_atual,

                ROUND(
                    SUM(cp.quantidade * hp.preco_medio)
                    -
                    SUM(cp.quantidade * cp.preco_unitario),
                    2
                ) AS lucro_prejuizo,

                ROUND(
                    (
                        (
                            SUM(cp.quantidade * hp.preco_medio)
                            -
                            SUM(cp.quantidade * cp.preco_unitario)
                        )
                        /
                        SUM(cp.quantidade * cp.preco_unitario)
                    ) * 100,
                    2
                ) AS rentabilidade_percentual

            FROM cards.compra cp

            INNER JOIN (
                SELECT
                    hp1.id_card,
                    hp1.preco_medio
                FROM cards.historico_preco hp1
                INNER JOIN (
                    SELECT
                        id_card,
                        MAX(data_coleta) AS ultima_data
                    FROM cards.historico_preco
                    GROUP BY id_card
                ) hp2
                    ON hp1.id_card = hp2.id_card
                    AND hp1.data_coleta = hp2.ultima_data
            ) hp
                ON hp.id_card = cp.id_card
        `);

        res.status(200).json(rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: 'Erro ao carregar dashboard'
        });
    }
};