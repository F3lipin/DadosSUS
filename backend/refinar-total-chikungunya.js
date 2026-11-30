const URL_BASE = "https://apidadosabertos.saude.gov.br/arboviroses/chikungunya";

let menorOffsetEncontrado = 2000000;
let maiorOffsetVazio = 5000000;

async function verificarOffset(offset) {
    const url = `${URL_BASE}?limit=1&offset=${offset}`;

    const resposta = await fetch(url);

    if (!resposta.ok) {
        throw new Error(`HTTP ${resposta.status} no offset ${offset}`);
    }

    const dados = await resposta.json();

    return Array.isArray(dados.chikungunya) && dados.chikungunya.length > 0;
}

async function refinar() {
    try {
        console.log("Refinando intervalo...\n");

        while (maiorOffsetVazio - menorOffsetEncontrado > 1) {
            const meio = Math.floor(
                (menorOffsetEncontrado + maiorOffsetVazio) / 2
            );

            console.log(`Testando offset ${meio}...`);

            const encontrado = await verificarOffset(meio);

            if (encontrado) {
                menorOffsetEncontrado = meio;
                console.log("Registro encontrado.");
            } else {
                maiorOffsetVazio = meio;
                console.log("Nenhum registro.");
            }

            console.log(
                `Intervalo atual: ${menorOffsetEncontrado} - ${maiorOffsetVazio}\n`
            );

            await new Promise(resolve => setTimeout(resolve, 500));
        }

        console.log("==============================");
        console.log("ESTIMATIVA CONCLUÍDA");
        console.log("Último offset com registro:", menorOffsetEncontrado);
        console.log("Primeiro offset sem registro:", maiorOffsetVazio);
        console.log("==============================");

    } catch (erro) {
        console.error("Teste interrompido:", erro.message);
    }
}

refinar();