import { useEffect, useState } from "react";
import { STATES, PERIODS } from "../data";

const API_IBGE =
  "https://servicodados.ibge.gov.br/api/v1/localidades";

export default function Filters({ draft, setDraft, onApply, onClear }) {
  const [municipios, setMunicipios] = useState([]);
  const [carregandoMunicipios, setCarregandoMunicipios] = useState(false);
  const [erroMunicipios, setErroMunicipios] = useState("");

  // Carrega municípios quando o estado é selecionado
  useEffect(() => {
    if (!draft.uf) {
      setMunicipios([]);
      setErroMunicipios("");
      setCarregandoMunicipios(false);
      return;
    }

    let cancelado = false;

    async function carregarMunicipios() {
      setCarregandoMunicipios(true);
      setErroMunicipios("");
      setMunicipios([]);

      try {
        // Busca os estados no IBGE para obter o código numérico da UF
        const respostaEstados = await fetch(
          `${API_IBGE}/estados`
        );

        if (!respostaEstados.ok) {
          throw new Error("Não foi possível carregar os estados.");
        }

        const estadosIBGE = await respostaEstados.json();

        const estadoSelecionado = estadosIBGE.find(
          estado => estado.sigla === draft.uf
        );

        if (!estadoSelecionado) {
          throw new Error("Estado não encontrado na API do IBGE.");
        }

        // Busca os municípios do estado selecionado
        const respostaMunicipios = await fetch(
          `${API_IBGE}/estados/${estadoSelecionado.id}/municipios`
        );

        if (!respostaMunicipios.ok) {
          throw new Error("Não foi possível carregar os municípios.");
        }

        const dadosMunicipios = await respostaMunicipios.json();

        if (!cancelado) {
          setMunicipios(
            dadosMunicipios.sort((a, b) =>
              a.nome.localeCompare(b.nome, "pt-BR")
            )
          );
        }
      } catch (erro) {
        if (!cancelado) {
          setErroMunicipios(erro.message);
        }
      } finally {
        if (!cancelado) {
          setCarregandoMunicipios(false);
        }
      }
    }

    carregarMunicipios();

    return () => {
      cancelado = true;
    };
  }, [draft.uf]);

  return (
    <div className="filters">
      <p className="section-label">Filtros de consulta</p>

      <div className="filter-grid">

        {/* Ano */}
        <div className="field">
          <label htmlFor="year">Ano de referência</label>

          <select
            id="year"
            value={draft.year}
            onChange={e =>
              setDraft({
                ...draft,
                year: Number(e.target.value)
              })
            }
          >
            {[2023, 2024, 2025].map(year => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        {/* Estado */}
        <div className="field">
          <label htmlFor="state">Estado (UF)</label>

          <select
            id="state"
            value={draft.uf}
            onChange={e =>
              setDraft({
                ...draft,
                uf: e.target.value,
                city: "",
                cityName: ""
              })
            }
          >
            <option value="">Brasil — todas as UFs</option>

            {STATES.map(state => (
              <option key={state[0]} value={state[0]}>
                {state[1]} ({state[0]})
              </option>
            ))}
          </select>
        </div>

        {/* Município */}
        <div className="field">
          <label htmlFor="city">Município</label>

          <select
            id="city"
            value={draft.city || ""}
            disabled={!draft.uf || carregandoMunicipios || !!erroMunicipios}
            onChange={e => {
              const codigo = e.target.value;

              const municipio = municipios.find(
                item => String(item.id) === codigo
              );

              setDraft({
                ...draft,
                city: codigo,
                cityName: municipio?.nome || ""
              });
            }}
          >
            <option value="">
              {!draft.uf
                ? "Selecione um estado primeiro"
                : carregandoMunicipios
                  ? "Carregando municípios..."
                  : "Selecione um município"}
            </option>

            {municipios.map(municipio => (
              <option
                key={municipio.id}
                value={String(municipio.id)}
              >
                {municipio.nome}
              </option>
            ))}
          </select>

          {erroMunicipios && (
            <small className="error">
              {erroMunicipios}
            </small>
          )}
        </div>

        {/* Período */}
        <div className="field">
          <label htmlFor="period">Período de consulta</label>

          <select
            id="period"
            value={draft.period}
            onChange={e =>
              setDraft({
                ...draft,
                period: e.target.value
              })
            }
          >
            {Object.entries(PERIODS).map(([key, value]) => (
              <option key={key} value={key}>
                {value[0]}
              </option>
            ))}
          </select>
        </div>

        {/* Ações */}
        <div className="filter-actions">
          <button
            className="primary"
            type="button"
            onClick={onApply}
          >
            Consultar dados
          </button>

          <button
            className="secondary"
            type="button"
            onClick={onClear}
          >
            Limpar filtros
          </button>
        </div>

      </div>
    </div>
  );
}
