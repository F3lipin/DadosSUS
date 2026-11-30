import { useMemo } from "react";
import { rowsFor } from "../data";
import { numberFormat, decimalFormat } from "../utils";
import {
  ComposableMap,
  Geographies,
  Geography
} from "react-simple-maps";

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
    .toLocaleLowerCase("pt-BR")
    .trim();

export default function BrazilStateGrid({ disease, filters }) {
  const allRows = useMemo(
    () => rowsFor(disease, filters.year, filters.period),
    [disease, filters.year, filters.period]
  );

  const byUF = useMemo(
    () => Object.fromEntries(allRows.map(row => [row.uf, row])),
    [allRows]
  );

  const selected = filters.uf
    ? rowsFor(
        disease,
        filters.year,
        filters.period,
        filters.uf,
        filters.city
      )[0]
    : null;

  return (
    <div className="map-layout">
      {/* MAPA */}
      <div className="panel map-panel">
        <p className="map-caption">
          Destaque da unidade federativa selecionada nos filtros
          de consulta.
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

                  const uf =
                    Object.entries(stateNames).find(
                      ([name]) => normalize(name) === normalizedName
                    )?.[1] ||
                    geo.properties.sigla ||
                    geo.properties.uf;

                  if (!uf) return null;

                  const isSelected = filters.uf === uf;

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={isSelected ? "#1766a3" : "#e7f1f8"}
                      stroke={isSelected ? "#083b66" : "#ffffff"}
                      strokeWidth={isSelected ? 2 : 1}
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

        <div className="legend">
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <i
              style={{
                width: "16px",
                height: "16px",
                display: "inline-block",
                backgroundColor: "#1766a3",
                border: "1px solid #083b66"
              }}
            />

            UF selecionada
          </span>

          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <i
              style={{
                width: "16px",
                height: "16px",
                display: "inline-block",
                backgroundColor: "#e7f1f8",
                border: "1px solid #cbd5e1"
              }}
            />

            Demais estados
          </span>
        </div>
      </div>

      {/* DETALHES */}
      <aside className="panel details">
        <span className="small">
          Detalhes da unidade federativa
        </span>

        <h3>
          {selected
            ? `${selected.name} (${selected.uf})`
            : "Brasil"}
        </h3>

        {selected ? (
          <>
            {[
              [
                "Casos notificados",
                numberFormat.format(selected.cases)
              ],
              [
                "Óbitos registrados",
                numberFormat.format(selected.deaths)
              ],
              [
                "Incidência / 100 mil",
                decimalFormat.format(selected.incidence)
              ]
            ].map(([label, value]) => (
              <div className="detail-row" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}

            <p>
              Indicadores para {filters.year},{" "}
              {filters.period === "all"
                ? "ano completo"
                : filters.period.toUpperCase()}.
              {" "}Município: {filters.city || "todos"}.
            </p>
          </>
        ) : (
          <p className="empty-detail">
            Indicadores referentes ao Brasil no recorte
            selecionado.
          </p>
        )}

        <span className="data-note">
          Dados demonstrativos; não representam estatísticas oficiais.
        </span>
      </aside>
    </div>
  );
}
