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
  amapá: "AP",
  amazonas: "AM",
  bahia: "BA",
  ceará: "CE",
  "distrito federal": "DF",
  "espírito santo": "ES",
  goiás: "GO",
  maranhão: "MA",
  "mato grosso": "MT",
  "mato grosso do sul": "MS",
  "minas gerais": "MG",
  pará: "PA",
  paraíba: "PB",
  paraná: "PR",
  pernambuco: "PE",
  piauí: "PI",
  "rio de janeiro": "RJ",
  "rio grande do norte": "RN",
  "rio grande do sul": "RS",
  rondônia: "RO",
  roraima: "RR",
  "santa catarina": "SC",
  "são paulo": "SP",
  sergipe: "SE",
  tocantins: "TO"
};

const normalize = (value = "") =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// ==============================
// FORMATACAO
// ==============================

function formatarNumero(valor) {
  return Number(valor || 0).toLocaleString("pt-BR");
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
// GRAFICO DE BARRAS
// ==============================

function GraficoBarras({
  titulo,
  descricao,
  dados,
  chaveNome,
  chaveValor,
  altura = 320,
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

      <div style={{ width: "100%", height: altura }}>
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
                  dataKey={chaveNome}
                  width={120}
                  tick={{ fontSize: 11 }}
                />
              </>
            ) : (
              <>
                <XAxis
                  dataKey={chaveNome}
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
              dataKey={chaveValor}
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
// MAPA DE DISTRIBUICAO
// ==============================

function MapaMpox({ estados }) {
  const dadosEstados = Array.isArray(estados)
    ? estados
    : [];

  const valores = dadosEstados.map(
    item => Number(item.total_registros || 0)
  );

  const maximo = Math.max(...valores, 0);

  function obterCor(total) {
    if (total <= 0 || maximo <= 0) {
      return "#e7f1f8";
    }

    const intensidade = total / maximo;

    if (intensidade < 0.25) return "#c5e3f5";
    if (intensidade < 0.50) return "#76b7df";
    if (intensidade < 0.75) return "#378ac1";

    return "#1766a3";
  }

  return (
    <article className="panel map-panel" style={{ padding: "20px" }}>
      <p className="map-caption">
        Distribuição dos registros de Mpox por unidade federativa.
      </p>

      <div className="brazil-map-container">
        <ComposableMap
          aria-label="Mapa do Brasil com distribuição dos registros de Mpox por estado"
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
              geographies.map(geo => {
                const rawName =
                  geo.properties.name ||
                  geo.properties.nome ||
                  geo.properties.NAME_1 ||
                  "";

                const normalizedName = normalize(rawName);

                const sigla =
                  Object.entries(stateNames).find(
                    ([name]) => normalize(name) === normalizedName
                  )?.[1] ||
                  geo.properties.sigla ||
                  geo.properties.uf;

                const registro = dadosEstados.find(
                  item => item.uf === sigla
                );

                const total = Number(
                  registro?.total_registros || 0
                );

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={obterCor(total)}
                    stroke="#ffffff"
                    strokeWidth={1.05}
                    style={{
                      default: {
                        outline: "none"
                      },
                      hover: {
                        outline: "none",
                        fill: "#083b66"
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
        className="legend"
        style={{
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
          marginTop: "12px"
        }}
      >
        {[
          ["#e7f1f8", "Sem registro"],
          ["#c5e3f5", "Baixa"],
          ["#76b7df", "Moderada"],
          ["#378ac1", "Alta"],
          ["#1766a3", "Maior concentração"]
        ].map(([cor, descricao]) => (
          <span
            key={descricao}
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
                background: cor,
                border: "1px solid #cbd5e1",
                display: "inline-block"
              }}
            />

            {descricao}
          </span>
        ))}
      </div>

      <p style={{ color: "#64748b", fontSize: "12px", marginTop: "12px" }}>
        As cores representam a distribuição relativa dos registros
        entre as UFs retornadas pelo backend.
      </p>
    </article>
  );
}

// ==============================
// DASHBOARD MPOX
// ==============================

export default function MpoxDashboard({ dados }) {
  if (!dados) return null;

  const estados =
    dados.estados?.estados || [];

  const serieTemporal =
    dados.serieTemporal?.serie || [];

  const faixasEtarias =
    dados.faixasEtarias?.faixas_etarias || [];

  const sintomas =
    dados.sintomas?.sintomas || [];

  const totalRegistros =
    dados.estados?.total_registros ?? 0;

  const totalUFs = estados.length;

  const totalIdadesValidas =
    dados.faixasEtarias?.total_idades_validas ?? 0;

  const totalRegistrosComSintoma =
    dados.sintomas?.total_registros_com_sintoma ?? 0;

  const totalSintomas =
    dados.sintomas?.total_sintomas_identificados ?? 0;

  return (
    <section
      aria-labelledby="mpox-real-heading"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px"
      }}
    >
      {/* CONTEXTO */}

      <div className="context">
        <h2 id="mpox-real-heading">
          Mpox
        </h2>

        <span>
          Dados retornados pela API aberta do Ministério da Saúde
        </span>
      </div>

      {/* MAPA */}

      <section>
        <div className="section-heading">
          <h2>Distribuição geográfica</h2>

          <p>
            Registros distribuídos pelas unidades federativas
          </p>
        </div>

        <MapaMpox estados={estados} />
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
          titulo="Registros consultados"
          valor={formatarNumero(totalRegistros)}
          descricao="Registros recebidos na coleta"
        />

        <Card
          titulo="Estados identificados"
          valor={formatarNumero(totalUFs)}
          descricao="UFs presentes nos registros"
        />

        <Card
          titulo="Idades classificadas"
          valor={formatarNumero(totalIdadesValidas)}
          descricao="Registros com idade válida"
        />

        <Card
          titulo="Registros com sintomas"
          valor={formatarNumero(totalRegistrosComSintoma)}
          descricao="Registros com sintomas informados"
        />
      </div>

      {/* EVOLUCAO TEMPORAL */}

      <section>
        <div className="section-heading">
          <h2>Evolução temporal</h2>

          <p>
            Distribuição mensal dos registros de Mpox
          </p>
        </div>

        <GraficoBarras
          titulo="Registros por mês"
          descricao="Quantidade de registros agrupados por mês de notificação."
          dados={serieTemporal}
          chaveNome="mes"
          chaveValor="total_registros"
          altura={340}
        />
      </section>

      {/* FAIXAS ETARIAS */}

      <section>
        <div className="section-heading">
          <h2>Distribuição por faixa etária</h2>

          <p>
            Classificação etária dos registros consultados
          </p>
        </div>

        <GraficoBarras
          titulo="Registros por faixa etária"
          dados={faixasEtarias}
          chaveNome="faixa_etaria"
          chaveValor="total_registros"
          altura={340}
        />
      </section>

      {/* SINTOMAS */}

      <section>
        <div className="section-heading">
          <h2>Registro de sintomas</h2>

          <p>
            Frequência dos sintomas identificados nos registros
          </p>
        </div>

        {sintomas.length > 0 ? (
          <GraficoBarras
            titulo="Sintomas identificados"
            descricao="Quantidade de registros associados a cada sintoma."
            dados={sintomas.slice(0, 15)}
            chaveNome="sintoma"
            chaveValor="total_registros"
            altura={Math.max(380, sintomas.slice(0, 15).length * 38)}
            horizontal
          />
        ) : (
          <article className="panel" style={{ padding: "20px" }}>
            <h3>Dados de sintomas indisponíveis</h3>

            <p>
              A consulta atual não retornou dados utilizáveis
              de sintomas.
            </p>
          </article>
        )}
      </section>

      {/* LIMITACOES */}

      <section className="notice">
        <strong>Limitações e transparência</strong>

        <ul>
          <li>
            Os indicadores representam os registros recebidos
            pela coleta realizada pelo backend.
          </li>

          <li>
            A coleta está limitada a até 1.000 registros.
          </li>

          <li>
            O mapa representa a distribuição dos registros
            entre as unidades federativas presentes na coleta.
          </li>

          <li>
            A série temporal representa os registros agrupados
            por mês de notificação.
          </li>

          <li>
            A distribuição de sintomas contabiliza a presença
            de cada sintoma nos registros. Um registro pode
            conter mais de um sintoma.
          </li>

          <li>
            A ausência de registros retornados não significa
            necessariamente ausência de casos.
          </li>
        </ul>
      </section>

      {/* DADOS BRUTOS */}

      <details className="panel" style={{ padding: "20px" }}>
        <summary>
          Visualizar respostas originais do backend
        </summary>

        <pre
          style={{
            overflowX: "auto",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            fontSize: "12px"
          }}
        >
          {JSON.stringify(dados, null, 2)}
        </pre>
      </details>
    </section>
  );
}
