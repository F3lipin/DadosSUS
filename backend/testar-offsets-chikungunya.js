const URL_BASE = "https://apidadosabertos.saude.gov.br/arboviroses/chikungunya";

const offsets = [2000000, 5000000, 10000000];

async function testarOffsets() {
    for (const offset of offsets) {
        try {
            const url = `${URL_BASE}?limit=1&offset=${offset}`;

            console.log(`\nTestando offset ${offset}...`);

            const resposta = await fetch(url);

            if (!resposta.ok) {
                console.log("HTTP:", resposta.status);
                continue;
            }

            const dados = await resposta.json();
            const registros = dados.chikungunya;

            console.log("Registros retornados:", registros?.length);

            if (registros?.length > 0) {
                console.log("Registro encontrado:");
                console.log(registros[0]);
            } else {
                console.log("Nenhum registro encontrado.");
            }

        } catch (erro) {
            console.log(`Erro no offset ${offset}:`, erro.message);
        }

        await new Promise(resolve => setTimeout(resolve, 1000));
    }
}

testarOffsets();