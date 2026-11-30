import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import {
  ComposableMap,
  Geographies,
  Geography
} from "react-simple-maps";

const geoUrl =
  "https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/brazil-states.geojson";

const nomesUF = {
  Acre: "AC",
  Alagoas: "AL",
  Amapa: "AP",
  Amazonas: "AM",
  Bahia: "BA",
  Ceara: "CE",
  DistritoFederal: "DF",
  EspiritoSanto: "ES",
  Goias: "GO",
  Maranhao: "MA",
  MatoGrosso: "MT",
  MatoGrossoDoSul: "MS",
  MinasGerais: "MG",
  Para: "PA",
  Paraiba: "PB",
  Parana: "PR",
  Pernambuco: "PE",
  Piaui: "PI",
  RiodeJaneiro: "RJ",
  RioGrandeDoNorte: "RN",
  RioGrandeDoSul: "RS",
  Rondonia: "RO",
  Roraima: "RR",
  SantaCatarina: "SC",
  SaoPaulo: "SP",
  Sergipe: "SE",
  Tocantins: "TO"
};

function normalizarNome(nome = "") {
  return String(nome)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s/g, "");
}

function formatarNumero(valor) {
  return Number(valor || 0).toLocaleString("pt-BR");
}

function extrairLista(dados, chaves) {
  if (Array.isArray(dados)) return dados;

  if (!dados || typeof dados !== "object") return [];

  for (const chave of chaves) {
    if (Array.isArray(dados[chave])) {
      return dados[chave];
    }
  }

  return [];
}

function Card({ titulo, valor, descricao }) {
  return (
    <article className="panel" style={{ padding: "20px" }}>
      <p style={{ margin: 0, opacity: 0.7 }}>{titulo}</p>

      <h2 style={{ margin: "12px 0", fontSize: "28px" }}>
        {valor}
      </h2>

      <small style={{ opacity: 0.7 }}>{descricao}</small>
    </article>
  );
}

function Grafico({
  titulo,
  descricao,
  dados,
  chave,
  nomeChave,
  horizontal = false
}) {
  return (
    <article className="panel" style={{ padding: "20px" }}>
      <h3>{titulo}</h3>

      {descricao && (
        <p style={{ opacity: 0.7, fontSize: "14px" }}>
          {descricao}
        </p>
      )}

      <div style={{ width: "100%", height: 350 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={dados}
            layout={horizontal ? "vertical" : "horizontal"}
            margin={{
              top: 10,
              right: 20,
              left: horizontal ? 40 : 10,
              bottom: 20
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />

            {horizontal ? (
              <>
                <XAxis type="number" />
                <YAxis
                  type="category"
                  dataKey={nomeChave}
                  width={100}
                />
              </>
            ) : (
              <>
                <XAxis
                  dataKey={nomeChave}
                  angle={-35}
                  textAnchor="end"
                  height={80}
                  interval="preserveStartEnd"
                />
                <YAxis />
              </>
            )}

            <Tooltip
              formatter={(valor) => formatarNumero(valor)}
            />

            <Bar
              dataKey={chave}
              fill="#0d9488"
              radius={[5, 5, 5, 5]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

function MapaCovid({ estados }) {
  const dadosUF = {};

  estados.forEach((registro) => {
    const uf = String(
      registro.uf || registro.state || registro.sigla || ""
    ).toUpperCase();

    const valor = Number(
      registro.casos_confirmados ??
      registro.total_casos ??
      registro.casos ??
      registro.total ??
      registro.value ??
      0
    );

    if (uf) {
      dadosUF[uf] = valor;
    }
  });

  const maiorValor = Math.max(1, ...Object.values(dadosUF));

  return (
    <article className="panel" style={{ padding: "20px" }}>
      <h3>Distribuição de casos por estado</h3>

      <p style={{ opacity: 0.7, fontSize: "14px" }}>
        Distribuição geográfica dos registros retornados pela consulta.
      </p>

      <div style={{ width: "100%", maxWidth: 900, margin: "auto" }}>
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{
            scale: 650,
            center: [-54, -15]
          }}
          width={800}
          height={500}
          style={{ width: "100%", height: "auto" }}
        >
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const nome = normalizarNome(
                  geo.properties.name || ""
                );

                const uf = nomesUF[nome];
                const valor = dadosUF[uf] || 0;

                const intensidade =
                  valor > 0 ? valor / maiorValor : 0;

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={
                      valor === 0
                        ? "#e7f1f8"
                        : `rgba(13,148,136,${0.25 + intensidade * 0.75})`
                    }
                    stroke="#ffffff"
                    strokeWidth={0.7}
                    style={{
                      default: { outline: "none" },
                      hover: {
                        fill: "#1766a3",
                        outline: "none"
                      },
                      pressed: { outline: "none" }
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ComposableMap>
      </div>

      <small style={{ opacity: 0.7 }}>
        Estados com maior quantidade de casos apresentam
        maior intensidade de preenchimento.
      </small>
    </article>
  );
}

export default function CovidDashboard({
  resumo,
  estados,
  serie,
  municipios
}) {
  const listaEstados = extrairLista(estados, [
    "estados",
    "dados",
    "results"
  ]);

  const listaSerie = extrairLista(serie, [
    "serie",
    "evolucao",
    "dados",
    "results"
  ]);

  const listaMunicipios = extrairLista(municipios, [
    "municipios",
    "dados",
    "results"
  ]);

  const dadosRanking = listaEstados
    .map((registro) => ({
      uf: registro.uf || registro.state || registro.sigla || "—",
      total: Number(
        registro.casos_confirmados ??
        registro.total_casos ??
        registro.casos ??
        registro.total ??
        registro.value ??
        0
      )
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);

  const dadosSerie = listaSerie.map((registro) => ({
    data:
      registro.data ||
      registro.date ||
      registro.mes ||
      registro.ano ||
      registro.periodo ||
      "—",
    casos: Number(
      registro.casos_confirmados ??
      registro.total_casos ??
      registro.casos ??
      registro.total ??
      registro.value ??
      0
    )
  }));

  const totalCasos = Number(resumo?.total_casos || 0);
  const totalObitos = Number(resumo?.total_obitos || 0);
  const totalEstados = Number(
    resumo?.estados_monitorados ?? listaEstados.length
  );
  const totalMunicipios = Number(
    resumo?.municipios_monitorados ?? listaMunicipios.length
  );

  return (
    <div style={{ display: "grid", gap: "24px" }}>
      {/* INDICADORES */}
      <section>
        <div className="section-heading">
          <h2>Indicadores gerais de COVID-19</h2>
          <p>Resumo epidemiológico retornado pelo backend.</p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px"
          }}
        >
          <Card
            titulo="Casos registrados"
            valor={formatarNumero(totalCasos)}
            descricao="Total de casos retornados"
          />

          <Card
            titulo="Óbitos registrados"
            valor={formatarNumero(totalObitos)}
            descricao="Total de óbitos retornados"
          />

          <Card
            titulo="Estados monitorados"
            valor={formatarNumero(totalEstados)}
            descricao="Estados presentes na consulta"
          />

          <Card
            titulo="Municípios monitorados"
            valor={formatarNumero(totalMunicipios)}
            descricao="Municípios presentes na consulta"
          />
        </div>
      </section>

      {/* MAPA */}
      <section>
        <div className="section-heading">
          <h2>Distribuição geográfica</h2>
          <p>Distribuição dos registros por estado.</p>
        </div>

        <MapaCovid estados={listaEstados} />
      </section>

      {/* SÉRIE TEMPORAL */}
      <section>
        <div className="section-heading">
          <h2>Evolução temporal</h2>
          <p>Registros ao longo do período retornado.</p>
        </div>

        {dadosSerie.length > 0 ? (
          <Grafico
            titulo="Evolução dos casos"
            dados={dadosSerie}
            chave="casos"
            nomeChave="data"
          />
        ) : (
          <div className="notice">
            Não há dados temporais disponíveis nesta consulta.
          </div>
        )}
      </section>

      {/* RANKING */}
      <section>
        <div className="section-heading">
          <h2>Estados com maior número de casos</h2>
          <p>Comparação dos dez estados com maior quantidade.</p>
        </div>

        {dadosRanking.length > 0 ? (
          <Grafico
            titulo="Comparação entre estados"
            dados={dadosRanking}
            chave="total"
            nomeChave="uf"
            horizontal
          />
        ) : (
          <div className="notice">
            Não há dados estaduais disponíveis nesta consulta.
          </div>
        )}
      </section>

      {/* TRANSPARÊNCIA */}
      <section className="notice">
        <strong>Fonte dos dados</strong>

        <p>
          Dados epidemiológicos provenientes do conjunto
          caso_full.csv e disponibilizados pelo backend
          do projeto.
        </p>
      </section>
    </div>
  );
}