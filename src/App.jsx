import { useMemo, useState } from "react";
import Header from "./components/Header";
import DiseaseTabs from "./components/DiseaseTabs";
import Filters from "./components/Filters";
import Metrics from "./components/Metrics";
import BrazilStateGrid from "./components/BrazilStateGrid";
import EpidemiologyCharts from "./components/EpidemiologyCharts";
import Ranking from "./components/Ranking";
import InfoModal from "./components/InfoModal";
import ChikungunyaDashboard from "./components/ChikungunyaDashboard";
import MpoxDashboard from "./components/MpoxDashboard";

import {
  DEFAULT_FILTERS,
  DISEASES,
  PERIODS,
  rowsFor,
  STATES
} from "./data";

import {
  buscarResumoCovid,
  buscarEstadosCovid,
  buscarEstadosChikungunya,
  buscarSerieChikungunya,
  buscarFaixasEtariasChikungunya,
  buscarSintomasChikungunya,
  buscarClassificacaoEvolucaoChikungunya,
  buscarSexoChikungunya,
  buscarEstadosMpox,
  buscarSerieMpox,
  buscarFaixasEtariasMpox,
  buscarSintomasMpox
} from "./api";

import { numberFormat } from "./utils";

export default function App() {
  const [disease, setDisease] = useState("chikungunya");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [draft, setDraft] = useState(DEFAULT_FILTERS);
  const [infoOpen, setInfoOpen] = useState(false);

  // Controle da consulta
  const [consultaRealizada, setConsultaRealizada] = useState(false);
  const [erroFiltro, setErroFiltro] = useState("");

  // COVID-19
  const [resumoCovid, setResumoCovid] = useState(null);
  const [estadosCovid, setEstadosCovid] = useState(null);
  const [loadingCovid, setLoadingCovid] = useState(false);
  const [erroCovid, setErroCovid] = useState("");

  // Chikungunya
  const [dadosChikungunya, setDadosChikungunya] = useState(null);
  const [loadingChikungunya, setLoadingChikungunya] = useState(false);
  const [erroChikungunya, setErroChikungunya] = useState("");

  // Mpox
  const [dadosMpox, setDadosMpox] = useState(null);
  const [loadingMpox, setLoadingMpox] = useState(false);
  const [erroMpox, setErroMpox] = useState("");

  // Dados simulados utilizados no dashboard demonstrativo de COVID
  const rows = useMemo(
    () => rowsFor(disease, filters.year, filters.period, filters.uf, filters.city),
    [disease, filters]
  );

  const previous = useMemo(
    () => rowsFor(disease, filters.year - 1, filters.period, filters.uf, filters.city),
    [disease, filters]
  );

  const place =
    filters.cityName ||
    filters.city ||
    STATES.find(state => state[0] === filters.uf)?.[1] ||
    "Brasil";

  // Troca de doença
  function handleDiseaseChange(novaDoenca) {
    setDisease(novaDoenca);
    setConsultaRealizada(false);
    setErroFiltro("");

    setResumoCovid(null);
    setEstadosCovid(null);
    setDadosChikungunya(null);
    setDadosMpox(null);

    setErroCovid("");
    setErroChikungunya("");
    setErroMpox("");

    setLoadingCovid(false);
    setLoadingChikungunya(false);
    setLoadingMpox(false);
  }

  // Consulta somente após clicar no botão
  async function applyFilters() {
    const filtrosAplicados = { ...draft };

    setErroFiltro("");
    setConsultaRealizada(false);

    setResumoCovid(null);
    setEstadosCovid(null);
    setDadosChikungunya(null);
    setDadosMpox(null);

    setErroCovid("");
    setErroChikungunya("");
    setErroMpox("");

    // Chikungunya exige município com código IBGE
    if (
      disease === "chikungunya" &&
      (!filtrosAplicados.city ||
        !/^\d+$/.test(String(filtrosAplicados.city)))
    ) {
      setErroFiltro(
        "Para consultar Chikungunya, selecione um estado e um município."
      );
      return;
    }

    setFilters(filtrosAplicados);

    // CHIKUNGUNYA
    if (disease === "chikungunya") {
      setLoadingChikungunya(true);

      try {
        const ano = filtrosAplicados.year;
        const municipio = filtrosAplicados.city;

        const [
          estados,
          serieTemporal,
          faixasEtarias,
          sintomas,
          classificacaoEvolucao,
          sexo
        ] = await Promise.all([
          buscarEstadosChikungunya(ano, municipio),
          buscarSerieChikungunya(ano, municipio),
          buscarFaixasEtariasChikungunya(ano, municipio),
          buscarSintomasChikungunya(ano, municipio),
          buscarClassificacaoEvolucaoChikungunya(ano, municipio),
          buscarSexoChikungunya(ano, municipio)
        ]);

        setDadosChikungunya({
          estados,
          serieTemporal,
          faixasEtarias,
          sintomas,
          classificacaoEvolucao,
          sexo
        });

        setConsultaRealizada(true);
      } catch (erro) {
        console.error("Erro ao carregar Chikungunya:", erro);

        setErroChikungunya(
          "Não foi possível carregar os dados reais de Chikungunya."
        );
      } finally {
        setLoadingChikungunya(false);
      }

      return;
    }

    // COVID-19
    if (disease === "covid") {
      setLoadingCovid(true);

      try {
        const [resumo, estados] = await Promise.all([
          buscarResumoCovid(),
          buscarEstadosCovid()
        ]);

        setResumoCovid(resumo);
        setEstadosCovid(estados);

        setConsultaRealizada(true);
      } catch (erro) {
        console.error("Erro ao carregar COVID-19:", erro);

        setErroCovid(
          "Não foi possível carregar os dados reais de COVID-19."
        );
      } finally {
        setLoadingCovid(false);
      }

      return;
    }

    // MPOX
    if (disease === "mpox") {
      setLoadingMpox(true);

      try {
        const [
          estados,
          serieTemporal,
          faixasEtarias,
          sintomas
        ] = await Promise.all([
          buscarEstadosMpox(),
          buscarSerieMpox(),
          buscarFaixasEtariasMpox(),
          buscarSintomasMpox()
        ]);

        setDadosMpox({
          estados,
          serieTemporal,
          faixasEtarias,
          sintomas
        });

        setConsultaRealizada(true);
      } catch (erro) {
        console.error("Erro ao carregar Mpox:", erro);

        setErroMpox(
          "Não foi possível carregar os dados reais de Mpox."
        );
      } finally {
        setLoadingMpox(false);
      }
    }
  }

  // Limpar filtros
  function clearFilters() {
    setDraft({ ...DEFAULT_FILTERS });
    setFilters({ ...DEFAULT_FILTERS });
    setConsultaRealizada(false);
    setErroFiltro("");

    setResumoCovid(null);
    setEstadosCovid(null);
    setDadosChikungunya(null);
    setDadosMpox(null);

    setErroCovid("");
    setErroChikungunya("");
    setErroMpox("");
  }

  return (
    <>
      <Header onInfo={() => setInfoOpen(true)} />

      <main className="shell">
        <div className="intro">
          <div>
            <h2>Visão geral da vigilância</h2>

            <p>
              Explore indicadores e tendências epidemiológicas
              no território brasileiro.
            </p>
          </div>

          <span className="badge">BASE EM INTEGRAÇÃO</span>
        </div>

        {/* FILTROS */}
        <div className="panel">
          <DiseaseTabs
            disease={disease}
            onChange={handleDiseaseChange}
          />

          <Filters
            draft={draft}
            setDraft={setDraft}
            onApply={applyFilters}
            onClear={clearFilters}
          />

          {erroFiltro && (
            <div className="notice" aria-live="polite">
              <p>{erroFiltro}</p>
            </div>
          )}
        </div>

        {/* INTEGRAÇÃO COVID */}
        {disease === "covid" && consultaRealizada && (
          <section className="notice" aria-live="polite">
            <strong>Integração com dados reais de COVID-19</strong>

            {loadingCovid && <p>Consultando o backend...</p>}

            {erroCovid && <p>{erroCovid}</p>}

            {resumoCovid && !loadingCovid && (
              <>
                <p>
                  <strong>Casos:</strong>{" "}
                  {numberFormat.format(
                    Number(resumoCovid.total_casos || 0)
                  )}
                </p>

                <p>
                  <strong>Óbitos:</strong>{" "}
                  {numberFormat.format(
                    Number(resumoCovid.total_obitos || 0)
                  )}
                </p>

                <p>
                  <strong>Estados monitorados:</strong>{" "}
                  {resumoCovid.estados_monitorados}
                </p>

                <p>
                  <strong>Municípios monitorados:</strong>{" "}
                  {resumoCovid.municipios_monitorados}
                </p>

                <p>
                  <strong>Estados retornados:</strong>{" "}
                  {estadosCovid?.length ?? 0}
                </p>

                <small>
                  Os indicadores acima são retornados pelo backend.
                  As visualizações abaixo ainda utilizam dados
                  demonstrativos.
                </small>
              </>
            )}
          </section>
        )}

        {/* INTEGRAÇÃO CHIKUNGUNYA */}
        {disease === "chikungunya" && consultaRealizada && (
          <section className="notice" aria-live="polite">
            <strong>Integração com dados reais de Chikungunya</strong>

            {loadingChikungunya && <p>Consultando o backend...</p>}

            {erroChikungunya && <p>{erroChikungunya}</p>}

            {dadosChikungunya && !loadingChikungunya && (
              <>
                <p>
                  <strong>Status:</strong> Dados recebidos com sucesso.
                  {" "}6 consultas realizadas.
                </p>

                <p>
                  <strong>Município:</strong>{" "}
                  {filters.cityName || filters.city}
                </p>

                <p>
                  <strong>Ano:</strong> {filters.year}
                </p>

                <small>
                  A API de origem retorna um conjunto limitado de
                  registros por consulta. Os resultados não representam
                  necessariamente o total de notificações do município.
                </small>
              </>
            )}
          </section>
        )}

        {/* INTEGRAÇÃO MPOX */}
        {disease === "mpox" && consultaRealizada && dadosMpox && (
          <section className="notice" aria-live="polite">
            <strong>Integração com dados reais de Mpox</strong>

            <p>
              <strong>Status:</strong> Dados recebidos com sucesso.
            </p>

            <p>
              <strong>Consultas realizadas:</strong> 4
            </p>

            <details>
              <summary>Visualizar respostas do backend</summary>

              <pre
                style={{
                  overflowX: "auto",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                  fontSize: "12px"
                }}
              >
                {JSON.stringify(dadosMpox, null, 2)}
              </pre>
            </details>

            <small>
              As análises abaixo utilizam os dados retornados
              pela API aberta do Ministério da Saúde.
            </small>
          </section>
        )}

        {/* CONTEXTO */}
        <div className="context">
          <h2>Indicadores · {DISEASES[disease].name}</h2>

          <span>
            {place} · {filters.year} · {PERIODS[filters.period][0]}
          </span>
        </div>

        {/* DASHBOARD REAL DE CHIKUNGUNYA */}
        {disease === "chikungunya" && (
          <>
            {loadingChikungunya && (
              <section className="notice" aria-live="polite">
                <p>Consultando dados de Chikungunya...</p>
              </section>
            )}

            {erroChikungunya && (
              <section className="notice" aria-live="polite">
                <p>{erroChikungunya}</p>
              </section>
            )}

            {consultaRealizada &&
              dadosChikungunya &&
              !loadingChikungunya &&
              !erroChikungunya && (
                <ChikungunyaDashboard
                  dados={dadosChikungunya}
                  filters={filters}
                />
              )}
          </>
        )}

        {/* DASHBOARD REAL DE MPOX */}
        {disease === "mpox" && (
          <>
            {loadingMpox && (
              <section className="notice" aria-live="polite">
                <p>Consultando dados reais de Mpox...</p>
              </section>
            )}

            {erroMpox && (
              <section className="notice" aria-live="polite">
                <p>{erroMpox}</p>
              </section>
            )}

            {consultaRealizada &&
              dadosMpox &&
              !loadingMpox &&
              !erroMpox && (
                <MpoxDashboard dados={dadosMpox} />
              )}
          </>
        )}

        {/* DASHBOARD DEMONSTRATIVO DE COVID-19 */}
        {disease === "covid" && (
          <>
            {loadingCovid && (
              <section className="notice" aria-live="polite">
                <p>Consultando dados de COVID-19...</p>
              </section>
            )}

            {erroCovid && (
              <section className="notice" aria-live="polite">
                <p>{erroCovid}</p>
              </section>
            )}

            {consultaRealizada && (
              <>
                {/* INDICADORES DEMONSTRATIVOS */}
                <Metrics
                  rows={rows}
                  previous={previous}
                  year={filters.year}
                />

                {/* MAPA */}
                <section aria-labelledby="map-heading">
                  <div className="section-heading">
                    <h2 id="map-heading">
                      Distribuição epidemiológica por UF
                    </h2>

                    <p>
                      Destaque geográfico conforme o estado
                      selecionado nos filtros.
                    </p>
                  </div>

                  <BrazilStateGrid
                    disease={disease}
                    filters={filters}
                  />
                </section>

                {/* GRÁFICOS */}
                <section aria-labelledby="charts-heading">
                  <div className="section-heading">
                    <h2 id="charts-heading">
                      Análise temporal e comparativa
                    </h2>

                    <p>
                      Gráficos demonstrativos da análise epidemiológica.
                    </p>
                  </div>

                  <EpidemiologyCharts
                    rows={rows}
                    previous={previous}
                    filters={filters}
                    disease={disease}
                  />
                </section>

                {/* RANKING */}
                <section aria-labelledby="ranking-heading">
                  <div className="section-heading">
                    <h2 id="ranking-heading">
                      Ranking epidemiológico
                    </h2>

                    <p>
                      Clique nos títulos para ordenar as colunas.
                    </p>
                  </div>

                  <Ranking
                    rows={rows}
                    previous={previous}
                  />
                </section>
              </>
            )}
          </>
        )}

        {/* TELA INICIAL */}
        {!consultaRealizada &&
          !loadingCovid &&
          !loadingChikungunya &&
          !loadingMpox && (
            <section className="notice">
              <strong>Consulta epidemiológica</strong>

              <p>
                Selecione os filtros desejados e clique em
                Consultar dados para visualizar os indicadores.
              </p>
            </section>
          )}
      </main>

      {/* RODAPÉ */}
      <footer>
        <div className="shell footer-inner">
          <span>
            Monitoramento Epidemiológico · Projeto acadêmico
            de visualização de dados em saúde
          </span>

          <span>
            Integração progressiva com fontes de dados do SUS.
          </span>
        </div>
      </footer>

      <InfoModal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
      />
    </>
  );
}
