require('dotenv').config();

const express = require('express');
const cors = require('cors');
const compraRoutes = require('./routes/compraRoutes');
const cardRoutes = require('./routes/cardRoutes');
const historicoPrecoRoutes = require('./routes/historicoPrecoRoutes');
const onePieceRoutes = require('./routes/onePieceRoutes');

const app = express();

const port = process.env.PORT || 8016;

app.use(cors());
app.use(express.json());

app.use('/compras', compraRoutes);
app.use('/historico-preco', historicoPrecoRoutes);

app.use('/cards', cardRoutes);
app.use('/op', onePieceRoutes);

const db = require('./config/database');

async function testarConexao() {
    try {
        const connection = await db.getConnection();

        console.log('✅ Conectado ao MySQL com sucesso!');

        connection.release();
    } catch (error) {
        console.error('❌ Erro ao conectar ao MySQL');
        console.error(error.message);
    }
}

testarConexao();

app.listen(8016, () => {
    console.log(`http://127.0.0.1:${port}`);
});