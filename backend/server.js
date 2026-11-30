
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db.js";

import mpoxAnaliseRouter from "./rotas/mpox.js";
import chikungunyaRouter from "./rotas/chikungunya.js";
import covidRouter from "./rotas/covid19.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// Rotas das doenças
app.use("/api/mpox", mpoxAnaliseRouter);
app.use("/api/chikungunya", chikungunyaRouter);
app.use("/api/covid", covidRouter);

// Rota inicial
app.get("/", (req, res) => {
    res.json({
        mensagem: "Backend da Plataforma Epidemiológica funcionando!"
    });
});

// Rota de status
app.get("/api/status", (req, res) => {
    res.json({
        status: "online",
        projeto: "Plataforma Inteligente de Monitoramento Epidemiológico"
    });
});

// Rota de teste do banco
app.get("/api/teste-banco", async (req, res) => {
    try {
        const resultado = await pool.query("SELECT NOW()");

        res.json({
            mensagem: "Conexão com Supabase funcionando!",
            horario: resultado.rows[0].now
        });
    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            mensagem: "Erro ao conectar ao banco de dados."
        });
    }
});

// API de dados abertos de Mpox
app.get("/api/mpox", async (req, res) => {
    try {
        const limit = req.query.limit === undefined
            ? 100
            : Number(req.query.limit);

        const offset = req.query.offset === undefined
            ? 0
            : Number(req.query.offset);

        // Validação dos parâmetros
        if (
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                mensagem: "O limit deve ser um inteiro entre 1 e 100."
            });
        }

        if (
            !Number.isInteger(offset) ||
            offset < 0
        ) {
            return res.status(400).json({
                mensagem: "O offset deve ser um inteiro igual ou maior que zero."
            });
        }

        const url = new URL(
            "https://apidadosabertos.saude.gov.br/vigilancia-e-meio-ambiente/mpox"
        );

        url.searchParams.set("limit", limit);
        url.searchParams.set("offset", offset);

        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error(
                `API externa retornou status ${resposta.status}`
            );
        }

        const dados = await resposta.json();

        res.json(dados);

    } catch (erro) {
        console.error("Erro ao consultar API de Mpox:", erro);

        res.status(500).json({
            mensagem: "Erro ao buscar dados de Mpox na API externa."
        });
    }
});

// Inicialização do servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
