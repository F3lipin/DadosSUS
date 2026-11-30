const URL = "https://apidadosabertos.saude.gov.br/arboviroses/chikungunya?limit=1&offset=0";

async function testar() {
    try {
        const resposta = await fetch(URL);

        console.log("Status HTTP:", resposta.status);
        console.log("\nCabeçalhos da API:");

        for (const [nome, valor] of resposta.headers.entries()) {
            console.log(`${nome}: ${valor}`);
        }

        const dados = await resposta.json();

        console.log("\nQuantidade de registros retornados:", dados.chikungunya?.length);

    } catch (erro) {
        console.error("Erro:", erro.message);
    }
}

testar();