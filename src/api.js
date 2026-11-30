const API_URL = "http://localhost:3001";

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

export function buscarResumoCovid() {
    return requisicao("/api/covid/resumo");
}

export function buscarEstadosCovid() {
    return requisicao("/api/covid/estados");
}

export function buscarMunicipiosCovid(uf = "") {
    return requisicao(
        `/api/covid/municipios${uf ? `?uf=${uf}` : ""}`
    );
}

export function buscarSerieCovid(uf = "") {
    return requisicao(
        `/api/covid/serie-temporal${uf ? `?uf=${uf}` : ""}`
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
