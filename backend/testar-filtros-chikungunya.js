const URL_BASE = "https://apidadosabertos.saude.gov.br/arboviroses/chikungunya";

const parametros = [
    "nu_ano=2024",
    "sg_uf_not=29",
    "nu_ano=2024&sg_uf_not=29",
    "dt_notific=2024-01-01"
];

async function testar() {
    for (const parametro of parametros) {
        try {
            const url = `${URL_BASE}?limit=3&offset=0&${parametro}`;

            console.log("\n================================");
            console.log("Testando:", parametro);

            const resposta = await fetch(url);

            console.log("Status HTTP:", resposta.status);

            const dados = await resposta.json();

            if (Array.isArray(dados.chikungunya)) {
                console.log("Registros retornados:", dados.chikungunya.length);
                console.log("Dados:", dados.chikungunya);
            } else {
                console.log("Resposta:", dados);
            }

        } catch (erro) {
            console.log("Erro:", erro.message);
        }

        await new Promise(resolve => setTimeout(resolve, 1000));
    }
}

testar();