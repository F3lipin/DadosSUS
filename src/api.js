const API_URL = "https://dadossus.onrender.com";

async function requisicao(endpoint) {
    const resposta = await fetch(`${API_URL}${endpoint}`);

    if (!resposta.ok) {
        throw new Error(`Erro na requisição: ${resposta.status}`);
    }

    return resposta.json();
}

// ==============================
// COVID-19
// ==============================

// Monta os filtros de COVID-19
function montarFiltrosCovid(ano, uf, municipio) {
    const parametros = new URLSearchParams();

    if (ano) parametros.set("ano", ano);
    if (uf) parametros.set("uf", uf);
    if (municipio) parametros.set("municipio", municipio);

    return `?${parametros.toString()}`;
}

export function buscarResumoCovid(ano, uf = "", municipio = "") {
    return requisicao(
        `/api/covid/resumo${montarFiltrosCovid(ano, uf, municipio)}`
    );
}

export function buscarEstadosCovid(ano, uf = "", municipio = "") {
    return requisicao(
        `/api/covid/estados${montarFiltrosCovid(ano, uf, municipio)}`
    );
}

export function buscarMunicipiosCovid(ano, uf = "", municipio = "") {
    return requisicao(
        `/api/covid/municipios${montarFiltrosCovid(ano, uf, municipio)}`
    );
}

export function buscarSerieCovid(ano, uf = "", municipio = "") {
    return requisicao(
        `/api/covid/serie-temporal${montarFiltrosCovid(ano, uf, municipio)}`
    );
}

// ==============================
// CHIKUNGUNYA
// ==============================

export function buscarEstadosChikungunya(ano, municipio) {
    return requisicao(
        `/api/chikungunya/estados?nu_ano=${ano}&id_municipic=${municipio}`
    );
}

export function buscarSerieChikungunya(ano, municipio) {
    return requisicao(
        `/api/chikungunya/serie-temporal?nu_ano=${ano}&id_municipic=${municipio}`
    );
}

export function buscarFaixasEtariasChikungunya(ano, municipio) {
    return requisicao(
        `/api/chikungunya/faixas-etarias?nu_ano=${ano}&id_municipic=${municipio}`
    );
}

export function buscarSintomasChikungunya(ano, municipio) {
    return requisicao(
        `/api/chikungunya/sintomas?nu_ano=${ano}&id_municipic=${municipio}`
    );
}

export function buscarClassificacaoEvolucaoChikungunya(ano, municipio) {
    return requisicao(
        `/api/chikungunya/classificacao-evolucao?nu_ano=${ano}&id_municipic=${municipio}`
    );
}

export function buscarSexoChikungunya(ano, municipio) {
    return requisicao(
        `/api/chikungunya/sexo?nu_ano=${ano}&id_municipic=${municipio}`
    );
}

// ==============================
// MPOX
// ==============================

export function buscarEstadosMpox() {
    return requisicao("/api/mpox/estados");
}

export function buscarSerieMpox() {
    return requisicao("/api/mpox/serie-temporal");
}

export function buscarFaixasEtariasMpox() {
    return requisicao("/api/mpox/faixas-etarias");
}

export function buscarSintomasMpox() {
    return requisicao("/api/mpox/sintomas");
}
