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

// ==============================
// MAPA
// ==============================

const geoUrl =
  "https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/brazil-states.geojson";

const stateNames = {
  acre: "AC",
  alagoas: "AL",
  amapa: "AP",
  amazonas: "AM",
  bahia: "BA",
  ceara: "CE",
  "distrito federal": "DF",
  "espirito santo": "ES",
  goias: "GO",
  maranhao: "MA",
  "mato grosso": "MT",
  "mato grosso do sul": "MS",
  "minas gerais": "MG",
  para: "PA",
  paraiba: "PB",
  parana: "PR",
  pernambuco: "PE",
  piaui: "PI",
  "rio de janeiro": "RJ",
  "rio grande do norte": "RN",
  "rio grande do sul": "RS",
  rondonia: "RO",
  roraima: "RR",
  "santa catarina": "SC",
  "sao paulo": "SP",
  sergipe: "SE",
  tocantins: "TO"
};

function normalizarNome(nome = "") {
  return String(nome)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// ==============================
// FORMATACAO
// ==============================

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

// ==============================
// CARD
// ==============================

function Card({ titulo, valor, descricao }) {
  return (
    <article className="panel" style={{ padding: "20px" }}>
      <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
        {titulo}
      </p>

      <h3 style={{ margin: "8px 0", fontSize: "28px" }}>
        {valor}
      </h3>

      {descricao && (
        <small style={{ color: "#64748b" }}>
          {descricao}
        </small>
      )}
    </article>
  );
}

// ==============================
// GRAFICO
// ==============================

function Grafico({
  titulo,
  descricao,
  dados,
  chave,
  nomeChave,
  horizontal = false
}) {
  if (!Array.isArray(dados) || dados.length === 0) {
    return (
      <article className="panel" style={{ padding: "20px" }}>
        <h3>{titulo}</h3>
        <p>Não há dados disponíveis para esta visualização.</p>
      </article>
    );
  }

  return (
    <article className="panel" style={{ padding: "20px" }}>
      <h3>{titulo}</h3>

      {descricao && (
        <p style={{ color: "#64748b", fontSize: "13px" }}>
          {descricao}
        </p>
      )}

      <div style={{ width: "100%", height: 350 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={dados}
            layout={horizontal ? "vertical" : "horizontal"}
            margin={{
              top: 15,
              right: 20,
              left: horizontal ? 25 : 10,
              bottom: 10
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />

            {horizontal ? (
              <>
                <XAxis
                  type="number"
                  tickFormatter={formatarNumero}
                  tick={{ fontSize: 12 }}
                />

                <YAxis
                  type="category"
                  dataKey={nomeChave}
                  width={120}
                  tick={{ fontSize: 11 }}
                />
              </>
            ) : (
              <>
                <XAxis
                  dataKey={nomeChave}
                  tick={{ fontSize: 12 }}
                />

                <YAxis
                  tickFormatter={formatarNumero}
                  tick={{ fontSize: 12 }}
                />
              </>
            )}

            <Tooltip
              formatter={(valor) => formatarNumero(valor)}
            />

            <Bar
              dataKey={chave}
              name="Registros"
              fill="#0d9488"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

// ==============================
// MAPA COM UF SELECIONADA
// ==============================

function MapaCovid({ ufSelecionada }) {
  const uf = String(ufSelecionada || "").toUpperCase();

  return (
    <article className="panel map-panel" style={{ padding: "20px" }}>
      <p className="map-caption">
        Destaque geográfico conforme o estado selecionado nos filtros.
      </p>

      <div className="brazil-map-container">
        <ComposableMap
          aria-label="Mapa do Brasil destacando o estado selecionado"
          projection="geoMercator"
          projectionConfig={{
            scale: 690,
            center: [-54, -15]
          }}
          width={800}
          height={500}
          style={{
            width: "100%",
            height: "auto"
          }}
        >
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const nome = normalizarNome(
                  geo.properties.name ||
                  geo.properties.nome ||
                  geo.properties.NAME_1 ||
                  ""
                );

                const sigla =
                  stateNames[nome] ||
                  geo.properties.sigla ||
                  geo.properties.uf;

                const selecionado = sigla === uf;

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={
                      selecionado
                        ? "#1766a3"
                        : "#e7f1f8"
                    }
                    stroke="#ffffff"
                    strokeWidth={1.05}
                    style={{
                      default: {
                        outline: "none"
                      },
                      hover: {
                        outline: "none",
                        fill: selecionado
                          ? "#083b66"
                          : "#c5e3f5"
                      },
                      pressed: {
                        outline: "none"
                      }
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ComposableMap>
      </div>

      <div
        style={{
          display: "flex",
          gap: "12px",
          alignItems: "center",
          marginTop: "12px",
          flexWrap: "wrap"
        }}
      >
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "12px"
          }}
        >
          <i
            style={{
              width: "16px",
              height: "16px",
              background: "#1766a3",
              border: "1px solid #cbd5e1",
              display: "inline-block"
            }}
          />

          Estado selecionado
        </span>

        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "12px"
          }}
        >
          <i
            style={{
              width: "16px",
              height: "16px",
              background: "#e7f1f8",
              border: "1px solid #cbd5e1",
              display: "inline-block"
            }}
          />

          Demais estados
        </span>
      </div>

      <p style={{ color: "#64748b", fontSize: "12px", marginTop: "12px" }}>
        O mapa destaca somente a unidade federativa selecionada
        nos filtros. As cores não representam quantidade de casos.
      </p>
    </article>
  );
}

// ==============================
// DASHBOARD COVID
// ==============================

export default function CovidDashboard({
  resumo,
  estados,
  serie,
  municipios,
  filters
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

  // Ranking baseado nos dados estaduais recebidos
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

  // Série temporal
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

  // Indicadores
  const totalCasos = Number(resumo?.total_casos || 0);
  const totalObitos = Number(resumo?.total_obitos || 0);

  const totalEstados = Number(
    resumo?.estados_monitorados ?? listaEstados.length
  );

  const totalMunicipios = Number(
    resumo?.municipios_monitorados ?? listaMunicipios.length
  );

  return (
    <section
      aria-labelledby="covid-real-heading"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px"
      }}
    >
      {/* CONTEXTO */}

      <div className="context">
        <h2 id="covid-real-heading">
          COVID-19
        </h2>

        <span>
          Dados epidemiológicos disponibilizados pelo backend do projeto
        </span>
      </div>

      {/* MAPA */}

      <section>
        <div className="section-heading">
          <h2>Distribuição geográfica</h2>

          <p>
            Destaque do estado selecionado nos filtros
          </p>
        </div>

        <MapaCovid ufSelecionada={filters?.uf} />
      </section>

      {/* INDICADORES */}

      <div className="dashboard-metrics"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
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

      {/* EVOLUCAO TEMPORAL */}

      <section>
        <div className="section-heading">
          <h2>Evolução temporal</h2>

          <p>
            Registros ao longo do período retornado
          </p>
        </div>

        <Grafico
          titulo="Evolução dos casos"
          descricao="Quantidade de casos agrupados conforme a série temporal retornada pelo backend."
          dados={dadosSerie}
          chave="casos"
          nomeChave="data"
        />
      </section>

      {/* RANKING */}

      <section>
        <div className="section-heading">
          <h2>Estados com maior número de casos</h2>

          <p>
            Comparação dos dez estados com maior quantidade de registros
          </p>
        </div>

        <Grafico
          titulo="Comparação entre estados"
          dados={dadosRanking}
          chave="total"
          nomeChave="uf"
          horizontal
        />
      </section>

      {/* TRANSPARENCIA */}

      <section className="notice">
        <strong>Fonte dos dados</strong>

        <p>
          Dados epidemiológicos provenientes do conjunto
          caso_full.csv e disponibilizados pelo backend
          do projeto.
        </p>

        <p>
          O mapa representa apenas o estado selecionado nos filtros
          e não a distribuição de casos por unidade federativa.
        </p>
      </section>
    </section>
  );
}
