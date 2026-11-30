
const API_CHIKUNGUNYA =
    "https://apidadosabertos.saude.gov.br/arboviroses/chikungunya";

const LIMITE = 100;
const TOTAL_PAGINAS = 5;

async function coletarDados() {
    try {
        const requisicoes = [];

        for (let pagina = 0; pagina < TOTAL_PAGINAS; pagina++) {
            const offset = pagina * LIMITE;

            const url = new URL(API_CHIKUNGUNYA);

            url.searchParams.set("limit", LIMITE);
            url.searchParams.set("offset", offset);

            console.log(`Solicitando offset ${offset}...`);

            requisicoes.push(fetch(url));
        }

        const respostas = await Promise.all(requisicoes);

        for (const resposta of respostas) {
            if (!resposta.ok) {
                throw new Error(`Erro HTTP: ${resposta.status}`);
            }
        }

        const paginas = await Promise.all(
            respostas.map(resposta => resposta.json())
        );

        const registros = paginas.flatMap(
            pagina => pagina.chikungunya || []
        );

        console.log("==============================");
        console.log("COLETA CONCLUÍDA");
        console.log("Total de registros:", registros.length);
        console.log("==============================");

        console.log("Primeiro registro:");
        console.log(registros[0]);

    } catch (erro) {
        console.error("Erro na coleta:", erro.message);
    }
}

coletarDados();
