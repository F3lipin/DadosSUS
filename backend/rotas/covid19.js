import express from "express";
import { pool } from "../db.js";

const router = express.Router();

const ESTADOS_NORDESTE = [
    "AL", "BA", "CE", "MA", "PB", "PE", "PI", "RN", "SE"
];

const ANOS_VALIDOS = [2020, 2021, 2022];

// Valida os filtros recebidos
function validarFiltros(req, res) {
    const ano = Number(req.query.ano);
    const uf = req.query.uf
        ? req.query.uf.trim().toUpperCase()
        : null;
    const municipio = req.query.municipio
        ? String(req.query.municipio).trim()
        : null;

    if (!ANOS_VALIDOS.includes(ano)) {
        res.status(400).json({
            mensagem: "Ano inválido. Utilize 2020, 2021 ou 2022."
        });
        return null;
    }

    if (uf && !ESTADOS_NORDESTE.includes(uf)) {
        res.status(400).json({
            mensagem: "UF inválida. Utilize uma UF do Nordeste."
        });
        return null;
    }

    if (municipio && !/^\d+$/.test(municipio)) {
        res.status(400).json({
            mensagem: "Código IBGE do município inválido."
        });
        return null;
    }

    return { ano, uf, municipio };
}

// Constrói os parâmetros dos filtros
function parametrosFiltro({ ano, uf, municipio }) {
    return [ano, uf, municipio];
}

// RESUMO
router.get("/resumo", async (req, res) => {
    const filtros = validarFiltros(req, res);
    if (!filtros) return;

    try {
        const consulta = `
            WITH registros_recentes AS (
                SELECT DISTINCT ON (codigo_ibge)
                    codigo_ibge,
                    uf,
                    casos_confirmados,
                    obitos
                FROM covid19
                WHERE codigo_ibge IS NOT NULL
                  AND tipo_local = 'city'
                  AND EXTRACT(YEAR FROM data) = $1
                  AND ($2::text IS NULL OR uf = $2)
                  AND ($3::text IS NULL OR codigo_ibge::text = $3)
                ORDER BY codigo_ibge, data DESC
            )
            SELECT
                COALESCE(SUM(casos_confirmados), 0) AS total_casos,
                COALESCE(SUM(obitos), 0) AS total_obitos,
                COUNT(DISTINCT uf) AS estados_monitorados,
                COUNT(DISTINCT codigo_ibge) AS municipios_monitorados
            FROM registros_recentes;
        `;

        const resultado = await pool.query(
            consulta,
            parametrosFiltro(filtros)
        );

        res.json({
            doenca: "COVID-19",
            filtro_ano: filtros.ano,
            filtro_uf: filtros.uf,
            filtro_municipio: filtros.municipio,
            ...resultado.rows[0]
        });
    } catch (erro) {
        console.error("Erro ao consultar resumo COVID:", erro);

        res.status(500).json({
            mensagem: "Erro ao buscar resumo da COVID-19."
        });
    }
});

// ESTADOS
router.get("/estados", async (req, res) => {
    const filtros = validarFiltros(req, res);
    if (!filtros) return;

    try {
        const consulta = `
            WITH registros_recentes AS (
                SELECT DISTINCT ON (codigo_ibge)
                    codigo_ibge,
                    uf,
                    casos_confirmados,
                    obitos
                FROM covid19
                WHERE codigo_ibge IS NOT NULL
                  AND tipo_local = 'city'
                  AND EXTRACT(YEAR FROM data) = $1
                  AND ($2::text IS NULL OR uf = $2)
                  AND ($3::text IS NULL OR codigo_ibge::text = $3)
                ORDER BY codigo_ibge, data DESC
            )
            SELECT
                uf,
                COUNT(DISTINCT codigo_ibge) AS municipios_monitorados,
                COALESCE(SUM(casos_confirmados), 0) AS total_casos,
                COALESCE(SUM(obitos), 0) AS total_obitos
            FROM registros_recentes
            GROUP BY uf
            ORDER BY uf;
        `;

        const resultado = await pool.query(
            consulta,
            parametrosFiltro(filtros)
        );

        res.json({
            doenca: "COVID-19",
            filtro_ano: filtros.ano,
            filtro_uf: filtros.uf,
            estados: resultado.rows
        });
    } catch (erro) {
        console.error("Erro ao consultar estados COVID:", erro);

        res.status(500).json({
            mensagem: "Erro ao buscar dados por estado."
        });
    }
});

// MUNICÍPIOS
router.get("/municipios", async (req, res) => {
    const filtros = validarFiltros(req, res);
    if (!filtros) return;

    try {
        const consulta = `
            WITH registros_recentes AS (
                SELECT DISTINCT ON (codigo_ibge)
                    codigo_ibge,
                    municipio,
                    uf,
                    data,
                    casos_confirmados,
                    obitos
                FROM covid19
                WHERE codigo_ibge IS NOT NULL
                  AND tipo_local = 'city'
                  AND EXTRACT(YEAR FROM data) = $1
                  AND ($2::text IS NULL OR uf = $2)
                  AND ($3::text IS NULL OR codigo_ibge::text = $3)
                ORDER BY codigo_ibge, data DESC
            )
            SELECT
                codigo_ibge,
                municipio,
                uf,
                data AS data_referencia,
                casos_confirmados,
                obitos
            FROM registros_recentes
            ORDER BY uf, municipio;
        `;

        const resultado = await pool.query(
            consulta,
            parametrosFiltro(filtros)
        );

        res.json({
            doenca: "COVID-19",
            filtro_ano: filtros.ano,
            filtro_uf: filtros.uf,
            filtro_municipio: filtros.municipio,
            total_municipios: resultado.rows.length,
            municipios: resultado.rows
        });
    } catch (erro) {
        console.error("Erro ao consultar municípios COVID:", erro);

        res.status(500).json({
            mensagem: "Erro ao buscar dados dos municípios."
        });
    }
});

// SÉRIE TEMPORAL
router.get("/serie-temporal", async (req, res) => {
    const filtros = validarFiltros(req, res);
    if (!filtros) return;

    try {
        const consulta = `
            SELECT
                data,
                COALESCE(SUM(casos_confirmados), 0) AS total_casos,
                COALESCE(SUM(obitos), 0) AS total_obitos
            FROM covid19
            WHERE codigo_ibge IS NOT NULL
              AND tipo_local = 'city'
              AND EXTRACT(YEAR FROM data) = $1
              AND ($2::text IS NULL OR uf = $2)
              AND ($3::text IS NULL OR codigo_ibge::text = $3)
            GROUP BY data
            ORDER BY data;
        `;

        const resultado = await pool.query(
            consulta,
            parametrosFiltro(filtros)
        );

        res.json({
            doenca: "COVID-19",
            filtro_ano: filtros.ano,
            filtro_uf: filtros.uf,
            filtro_municipio: filtros.municipio,
            total_registros: resultado.rows.length,
            serie: resultado.rows
        });
    } catch (erro) {
        console.error("Erro ao consultar série temporal COVID:", erro);

        res.status(500).json({
            mensagem: "Erro ao buscar série temporal da COVID-19."
        });
    }
});

export default router;
