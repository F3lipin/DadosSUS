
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
  altura = 320
}) {
  if (!Array.isArray(dados) || dados.length === 0) {
    return (
      <article className="panel" style={{ padding: "20px" }}>
        <h3>{titulo}</h3>

        <p>
          Não há dados disponíveis para esta visualização.
        </p>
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
            margin={{
              top: 15,
              right: 20,
              left: 10,
              bottom: 10
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey={chaveNome}
              tick={{ fontSize: 12 }}
            />

            <YAxis
              tickFormatter={formatarNumero}
              tick={{ fontSize: 12 }}
            />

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
// MAPA DE DESTAQUE DA UF
// ==============================

function MapaChikungunya({ uf }) {
  return (
    <article className="panel map-panel" style={{ padding: "20px" }}>
      <p className="map-caption">
        Localização geográfica do município selecionado.
      </p>

      <div className="brazil-map-container">
        <ComposableMap
          aria-label="Mapa do Brasil com destaque para a unidade federativa selecionada"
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

                const isSelected = uf === sigla;

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={
                      isSelected
                        ? "#1766a3"
                        : "#e7f1f8"
                    }
                    stroke={
                      isSelected
                        ? "#083b66"
                        : "#ffffff"
                    }
                    strokeWidth={
                      isSelected
                        ? 2.2
                        : 1.05
                    }
                    style={{
                      default: {
                        outline: "none"
                      },
                      hover: {
                        outline: "none"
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
          gap: "20px",
          flexWrap: "wrap"
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <i
            style={{
              width: "16px",
              height: "16px",
              background: "#1766a3",
              border: "1px solid #083b66",
              display: "inline-block"
            }}
          />

          UF selecionada
        </span>

        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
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
    </article>
  );
}

// ==============================
// DASHBOARD MUNICIPAL
// ==============================

export default function ChikungunyaDashboard({ dados, filters }) {
  if (!dados) return null;

  const faixasEtarias =
    dados.faixasEtarias?.faixas_etarias || [];

  const distribuicaoSexo =
    dados.sexo?.distribuicao_sexo || [];

  const classificacao =
    dados.classificacaoEvolucao?.classificacao_final || [];

  const evolucao =
    dados.classificacaoEvolucao?.evolucao || [];

  const sintomas =
    dados.sintomas?.sintomas || [];

  const sintomasDisponiveis =
    dados.sintomas?.status === "disponivel" &&
    Array.isArray(sintomas) &&
    sintomas.length > 0;

  const totalRegistros =
    dados.estados?.total_registros ?? 0;

  const totalIdades =
    dados.faixasEtarias?.total_classificados ?? 0;

  const totalSexo = distribuicaoSexo.reduce(
    (total, item) => total + Number(item.total || 0),
    0
  );

  const idadesAusentes =
    dados.faixasEtarias?.idades_ausentes ?? 0;

  return (
    <section
      aria-labelledby="chikungunya-real-heading"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px"
      }}
    >
      {/* CONTEXTO */}

      <div className="context">
        <h2 id="chikungunya-real-heading">
          Chikungunya
        </h2>

        <span>
          Dados retornados pela API aberta do Ministério da Saúde
        </span>
      </div>

      {/* MAPA */}

      <section>
        <div className="section-heading">
          <h2>Localização geográfica</h2>

          <p>
            Município selecionado nos filtros
          </p>
        </div>

        <MapaChikungunya uf={filters?.uf || ""} />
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
          descricao="Registros recebidos na consulta municipal"
        />

        <Card
          titulo="Idades classificadas"
          valor={formatarNumero(totalIdades)}
          descricao="Registros com classificação etária"
        />

        <Card
          titulo="Registros por sexo"
          valor={formatarNumero(totalSexo)}
          descricao="Total da distribuição por sexo"
        />

        <Card
          titulo="Idades não informadas"
          valor={formatarNumero(idadesAusentes)}
          descricao="Registros sem idade classificada"
        />
      </div>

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
          chaveNome="faixa"
          chaveValor="total"
          altura={340}
        />

        {idadesAusentes > 0 && (
          <p className="notice">
            {formatarNumero(idadesAusentes)} registros
            não possuem idade classificada.
          </p>
        )}
      </section>

      {/* SEXO */}

      <section>
        <div className="section-heading">
          <h2>Distribuição por sexo</h2>

          <p>
            Distribuição conforme os dados retornados pela API
          </p>
        </div>

        <GraficoBarras
          titulo="Registros por sexo"
          dados={distribuicaoSexo}
          chaveNome="descricao"
          chaveValor="total"
          altura={300}
        />
      </section>

      {/* CLASSIFICACAO FINAL */}

      <section>
        <div className="section-heading">
          <h2>Classificação final</h2>

          <p>
            Distribuição conforme as classificações
            retornadas pelo backend
          </p>
        </div>

        <GraficoBarras
          titulo="Registros por classificação"
          descricao="Distribuição das classificações presentes na consulta."
          dados={classificacao}
          chaveNome="descricao"
          chaveValor="total"
          altura={340}
        />
      </section>

      {/* EVOLUCAO */}

      <section>
        <div className="section-heading">
          <h2>Evolução</h2>

          <p>
            Distribuição conforme os códigos de evolução retornados
          </p>
        </div>

        <GraficoBarras
          titulo="Registros por evolução"
          descricao="Distribuição conforme os dados de evolução presentes na consulta."
          dados={evolucao}
          chaveNome="descricao"
          chaveValor="total"
          altura={300}
        />
      </section>

      {/* SINTOMAS */}

      <section>
        <div className="section-heading">
          <h2>Registro de sintomas</h2>

          <p>
            Informações sobre sintomas presentes nos registros consultados
          </p>
        </div>

        {sintomasDisponiveis ? (
          <GraficoBarras
            titulo="Sintomas identificados"
            dados={sintomas}
            chaveNome="sintoma"
            chaveValor="total_registros"
            altura={380}
          />
        ) : (
          <article className="panel" style={{ padding: "20px" }}>
            <h3>Dados de sintomas indisponíveis</h3>

            <p>
              A consulta atual não retornou dados utilizáveis
              de sintomas para os registros analisados.
            </p>

            {dados.sintomas?.mensagem && (
              <p>
                {dados.sintomas.mensagem}
              </p>
            )}
          </article>
        )}
      </section>

      {/* LIMITACOES */}

      <section className="notice">
        <strong>Limitações e transparência</strong>

        <ul>
          <li>
            Os resultados representam os registros retornados
            na consulta municipal, não necessariamente o total
            de notificações do município.
          </li>

          <li>
            A consulta possui limite de até 1.000 registros.
          </li>

          <li>
            Os gráficos representam a distribuição dos registros
            efetivamente recebidos pelo backend.
          </li>

          <li>
            O mapa representa a localização geográfica do
            município consultado, não uma distribuição nacional
            de casos.
          </li>

          <li>
            A ausência de dados em uma visualização não significa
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
