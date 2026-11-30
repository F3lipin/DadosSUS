
import express from "express";

const router = express.Router();

const API_CHIKUNGUNYA =
    "https://apidadosabertos.saude.gov.br/arboviroses/chikungunya";

// Configurações
const LIMITE = 1000;
const TEMPO_CACHE = 5 * 60 * 1000; // 5 minutos

// Cache por consulta (ano + município)
const cacheConsultas = new Map();
const consultasEmAndamento = new Map();

// Obtém os filtros da requisição
function obterFiltros(req) {
    const nu_ano = req.query.nu_ano;
    const id_municipic = req.query.id_municipic;

    if (!nu_ano || !/^\d{4}$/.test(String(nu_ano))) {
        throw new Error("Informe um ano válido usando nu_ano.");
    }

    if (
        id_municipic === undefined ||
        id_municipic === ""
    ) {
        throw new Error(
            "Informe o código do município usando id_municipic."
        );
    }

    const filtros = {
        nu_ano: String(nu_ano),
        id_municipic: String(id_municipic)
    };

    if (!/^\d+$/.test(filtros.id_municipic)) {
        throw new Error("Código de município inválido.");
    }

    return filtros;
}

// Chave do cache
function criarChave(filtros) {
    return `${filtros.nu_ano}|${filtros.id_municipic}`;
}

// Busca uma única página de registros na API
async function buscarRegistrosAPI(filtros) {
    const url = new URL(API_CHIKUNGUNYA);

    url.searchParams.set("nu_ano", filtros.nu_ano);
    url.searchParams.set("id_municipic", filtros.id_municipic);
    url.searchParams.set("limit", LIMITE);
    url.searchParams.set("offset", "0");

    console.log(
        `Consultando Chikungunya | Ano ${filtros.nu_ano} | Município ${filtros.id_municipic} | Limite ${LIMITE}`
    );

    const resposta = await fetch(url);

    if (!resposta.ok) {
        throw new Error(
            `API Chikungunya retornou HTTP ${resposta.status}`
        );
    }

    const pagina = await resposta.json();
    const registros = pagina.chikungunya || [];

    console.log(
        `Consulta concluída | ${registros.length} registros retornados`
    );

    return registros;
}

// Busca registros usando cache específico por consulta
async function buscarTodosRegistros(req) {
    const filtros = obterFiltros(req);
    const chave = criarChave(filtros);

    // Cache válido
    const cache = cacheConsultas.get(chave);

    if (cache && Date.now() < cache.expiraEm) {
        console.log(`Cache utilizado | ${chave}`);
        return cache.registros;
    }

    // Evita duplicar consultas para filtros idênticos
    if (consultasEmAndamento.has(chave)) {
        return consultasEmAndamento.get(chave);
    }

    const consulta = (async () => {
        const registros = await buscarRegistrosAPI(filtros);

        cacheConsultas.set(chave, {
            registros,
            expiraEm: Date.now() + TEMPO_CACHE
        });

        // Limita o cache a 10 consultas diferentes
        if (cacheConsultas.size > 10) {
            const primeiraChave = cacheConsultas.keys().next().value;
            cacheConsultas.delete(primeiraChave);
        }

        return registros;
    })();

    consultasEmAndamento.set(chave, consulta);

    try {
        return await consulta;
    } finally {
        consultasEmAndamento.delete(chave);
    }
}

// Análise por estado
router.get("/estados", async (req, res) => {
    try {
        const registros = await buscarTodosRegistros(req);

        const estados = {};

        for (const registro of registros) {
            const uf = registro.sg_uf_not;

            if (
                uf === null ||
                uf === undefined ||
                uf === "" ||
                uf === "nan"
            ) {
                continue;
            }

            estados[uf] = (estados[uf] || 0) + 1;
        }

        const resultado = Object.entries(estados)
            .map(([codigo_uf, total]) => ({
                codigo_uf,
                total_registros: total
            }))
            .sort((a, b) => b.total_registros - a.total_registros);

        res.json({
            doenca: "Chikungunya",
            total_registros: registros.length,
            limite_consulta: LIMITE,
            estados: resultado
        });

    } catch (erro) {
        console.error("Erro na análise por estado:", erro);

        res.status(400).json({
            mensagem: erro.message
        });
    }
});

// Análise temporal
router.get("/serie-temporal", async (req, res) => {
    try {
        const registros = await buscarTodosRegistros(req);

        const meses = {};

        for (const registro of registros) {
            const data = registro.dt_notific;

            if (
                !data ||
                data === "nan" ||
                typeof data !== "string"
            ) {
                continue;
            }

            const mes = data.substring(0, 7);

            if (!/^\d{4}-\d{2}$/.test(mes)) {
                continue;
            }

            meses[mes] = (meses[mes] || 0) + 1;
        }

        const serie = Object.entries(meses)
            .map(([mes, total]) => ({
                mes,
                total_registros: total
            }))
            .sort((a, b) => a.mes.localeCompare(b.mes));

        res.json({
            doenca: "Chikungunya",
            total_registros: registros.length,
            limite_consulta: LIMITE,
            serie
        });

    } catch (erro) {
        console.error("Erro na série temporal:", erro);

        res.status(400).json({
            mensagem: erro.message
        });
    }
});

// Análise por faixa etária
router.get("/faixas-etarias", async (req, res) => {
    try {
        const registros = await buscarTodosRegistros(req);

        const faixas = {
            "Menor de 1 ano": 0,
            "1 a 4 anos": 0,
            "5 a 9 anos": 0,
            "10 a 14 anos": 0,
            "15 a 19 anos": 0,
            "20 a 29 anos": 0,
            "30 a 39 anos": 0,
            "40 a 49 anos": 0,
            "50 a 59 anos": 0,
            "60 a 69 anos": 0,
            "70 a 79 anos": 0,
            "80 anos ou mais": 0
        };

        let idadesAusentes = 0;
        let codigosInvalidos = 0;

        for (const registro of registros) {
            const valor = registro.nu_idade_n;

            if (
                valor === null ||
                valor === undefined ||
                valor === "" ||
                valor === "nan"
            ) {
                idadesAusentes++;
                continue;
            }

            const codigo = Number(valor);

            if (!Number.isInteger(codigo)) {
                codigosInvalidos++;
                continue;
            }

            const unidade = Math.floor(codigo / 1000);
            const idade = codigo % 1000;

            if (idade < 0 || idade > 999) {
                codigosInvalidos++;
                continue;
            }

            let idadeEmAnos;

            if (unidade === 1) {
                idadeEmAnos = idade / (24 * 365.25);
            } else if (unidade === 2) {
                idadeEmAnos = idade / 365.25;
            } else if (unidade === 3) {
                idadeEmAnos = idade / 12;
            } else if (unidade === 4) {
                idadeEmAnos = idade;
            } else {
                codigosInvalidos++;
                continue;
            }

            if (idadeEmAnos < 1) {
                faixas["Menor de 1 ano"]++;
            } else if (idadeEmAnos < 5) {
                faixas["1 a 4 anos"]++;
            } else if (idadeEmAnos < 10) {
                faixas["5 a 9 anos"]++;
            } else if (idadeEmAnos < 15) {
                faixas["10 a 14 anos"]++;
            } else if (idadeEmAnos < 20) {
                faixas["15 a 19 anos"]++;
            } else if (idadeEmAnos < 30) {
                faixas["20 a 29 anos"]++;
            } else if (idadeEmAnos < 40) {
                faixas["30 a 39 anos"]++;
            } else if (idadeEmAnos < 50) {
                faixas["40 a 49 anos"]++;
            } else if (idadeEmAnos < 60) {
                faixas["50 a 59 anos"]++;
            } else if (idadeEmAnos < 70) {
                faixas["60 a 69 anos"]++;
            } else if (idadeEmAnos < 80) {
                faixas["70 a 79 anos"]++;
            } else {
                faixas["80 anos ou mais"]++;
            }
        }

        const resultado = Object.entries(faixas).map(
            ([faixa, total]) => ({
                faixa,
                total
            })
        );

        res.json({
            doenca: "Chikungunya",
            total_registros: registros.length,
            limite_consulta: LIMITE,
            total_classificados:
                registros.length - idadesAusentes - codigosInvalidos,
            idades_ausentes: idadesAusentes,
            codigos_invalidos: codigosInvalidos,
            faixas_etarias: resultado
        });

    } catch (erro) {
        console.error("Erro nas faixas etárias:", erro);

        res.status(400).json({
            mensagem: erro.message
        });
    }
});

// Análise de sintomas
router.get("/sintomas", async (req, res) => {
    try {
        const registros = await buscarTodosRegistros(req);

        const camposSintomas = [
            "febre",
            "mialgia",
            "cefaleia",
            "exantema",
            "vomito",
            "nausea",
            "dor_costas",
            "conjuntvit",
            "artrite",
            "artralgia",
            "petequia_n",
            "leucopenia",
            "laco",
            "dor_retro"
        ];

        const registrosDisponiveis = registros.filter(registro =>
            camposSintomas.some(campo => {
                const valor = registro[campo];

                return (
                    valor !== null &&
                    valor !== undefined &&
                    valor !== "" &&
                    String(valor).toLowerCase() !== "nan"
                );
            })
        );

        if (registrosDisponiveis.length === 0) {
            return res.json({
                doenca: "Chikungunya",
                total_registros: registros.length,
                limite_consulta: LIMITE,
                status: "indisponivel",
                mensagem:
                    "Os campos de sintomas não possuem dados preenchidos na amostra analisada.",
                sintomas: []
            });
        }

        const sintomas = {};

        for (const campo of camposSintomas) {
            sintomas[campo] = 0;
        }

        for (const registro of registrosDisponiveis) {
            for (const campo of camposSintomas) {
                const valor = registro[campo];

                if (
                    valor !== null &&
                    valor !== undefined &&
                    valor !== "" &&
                    String(valor).toLowerCase() !== "nan" &&
                    valor !== 0 &&
                    valor !== "0"
                ) {
                    sintomas[campo]++;
                }
            }
        }

        const resultado = Object.entries(sintomas)
            .map(([sintoma, total]) => ({
                sintoma,
                total
            }))
            .sort((a, b) => b.total - a.total);

        res.json({
            doenca: "Chikungunya",
            total_registros: registros.length,
            limite_consulta: LIMITE,
            registros_com_dados_de_sintomas:
                registrosDisponiveis.length,
            status: "disponivel",
            sintomas: resultado
        });

    } catch (erro) {
        console.error("Erro nos sintomas:", erro);

        res.status(400).json({
            mensagem: erro.message
        });
    }
});

// Análise de classificação final e evolução
router.get("/classificacao-evolucao", async (req, res) => {
    try {
        const registros = await buscarTodosRegistros(req);

        const classificacoes = {};
        const evolucoes = {};

        const mapaEvolucao = {
            "1": "Cura",
            "3": "Óbito por outras causas",
            "9": "Ignorado"
        };

        function contabilizar(objeto, codigo, descricao) {
            if (!objeto[codigo]) {
                objeto[codigo] = {
                    codigo,
                    descricao,
                    total: 0
                };
            }

            objeto[codigo].total++;
        }

        for (const registro of registros) {
            const valorClassificacao = registro.classi_fin;

            const codigoClassificacao =
                valorClassificacao === null ||
                valorClassificacao === undefined ||
                valorClassificacao === "" ||
                String(valorClassificacao).toLowerCase() === "nan"
                    ? "ausente"
                    : String(valorClassificacao);

            contabilizar(
                classificacoes,
                codigoClassificacao,
                codigoClassificacao === "ausente"
                    ? "Não informado"
                    : `Código ${codigoClassificacao}`
            );

            const valorEvolucao = registro.evolucao;

            const codigoEvolucao =
                valorEvolucao === null ||
                valorEvolucao === undefined ||
                valorEvolucao === "" ||
                String(valorEvolucao).toLowerCase() === "nan"
                    ? "ausente"
                    : String(valorEvolucao);

            contabilizar(
                evolucoes,
                codigoEvolucao,
                codigoEvolucao === "ausente"
                    ? "Não informado"
                    : mapaEvolucao[codigoEvolucao] ||
                      `Código desconhecido (${codigoEvolucao})`
            );
        }

        res.json({
            doenca: "Chikungunya",
            total_registros: registros.length,
            limite_consulta: LIMITE,
            classificacao_final: Object.values(classificacoes)
                .sort((a, b) => b.total - a.total),
            evolucao: Object.values(evolucoes)
                .sort((a, b) => b.total - a.total)
        });

    } catch (erro) {
        console.error("Erro na classificação/evolução:", erro);

        res.status(400).json({
            mensagem: erro.message
        });
    }
});

// Análise por sexo
router.get("/sexo", async (req, res) => {
    try {
        const registros = await buscarTodosRegistros(req);

        const agrupamento = {};

        const descricoes = {
            M: "Masculino",
            F: "Feminino",
            I: "Ignorado"
        };

        for (const registro of registros) {
            const codigo = registro.cs_sexo;

            let chave;

            if (
                codigo === null ||
                codigo === undefined ||
                String(codigo).trim() === ""
            ) {
                chave = "ausente";
            } else {
                chave = String(codigo).trim().toUpperCase();
            }

            const descricao =
                chave === "ausente"
                    ? "Não informado"
                    : descricoes[chave] ||
                      `Código desconhecido (${chave})`;

            if (!agrupamento[chave]) {
                agrupamento[chave] = {
                    codigo: chave,
                    descricao,
                    total: 0
                };
            }

            agrupamento[chave].total++;
        }

        res.json({
            doenca: "Chikungunya",
            total_registros: registros.length,
            limite_consulta: LIMITE,
            distribuicao_sexo: Object.values(agrupamento)
                .sort((a, b) => b.total - a.total)
        });

    } catch (erro) {
        console.error("Erro na análise por sexo:", erro);

        res.status(400).json({
            mensagem: erro.message
        });
    }
});

export default router;
