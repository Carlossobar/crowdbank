import type { ReactNode } from "react";
import type { RankingBank } from "../../hooks/useRankings";
import { useLanguage } from "../../i18n/LanguageContext";

interface Props {
  bank: RankingBank;
  index: number;
  category: "stability" | "price" | "service" | "benefits";
}

export default function RankingRow({ bank, index, category }: Props) {
  const { t } = useLanguage();

  let scoreDisplay: ReactNode = "";

  if (category === "stability") {
    scoreDisplay =
      bank.scores.stability_incidents === 0
        ? t("podium.metric.no_outages")
        : `${bank.scores.stability_incidents} ${
            bank.scores.stability_incidents === 1
              ? t("podium.metric.outage")
              : t("podium.metric.outages")
          }`;
  } else if (category === "price") {
    scoreDisplay = `${bank.scores.fair_price} ${t("podium.metric.price_pts")}`;
  } else if (category === "benefits") {
    scoreDisplay = (
      <div className="d-flex justify-content-end gap-2 align-items-center flex-wrap">
        <span className="me-2 fw-bold text-dark">
          {bank.scores.benefits}{" "}
          {bank.scores.benefits === 1
            ? t("podium.metric.benefit")
            : t("podium.metric.benefits")}
        </span>
        {bank.scores.benefits_by_category?.supermercados > 0 && (
          <span className="badge bg-light text-dark border">
            🛒 {bank.scores.benefits_by_category.supermercados}
          </span>
        )}
        {bank.scores.benefits_by_category?.restaurantes > 0 && (
          <span className="badge bg-light text-dark border">
            🍔 {bank.scores.benefits_by_category.restaurantes}
          </span>
        )}
        {bank.scores.benefits_by_category?.salud > 0 && (
          <span className="badge bg-light text-dark border">
            💊 {bank.scores.benefits_by_category.salud}
          </span>
        )}
        {bank.scores.benefits_by_category?.retail > 0 && (
          <span className="badge bg-light text-dark border">
            🛍️ {bank.scores.benefits_by_category.retail}
          </span>
        )}
        {bank.scores.benefits_by_category?.entretencion > 0 && (
          <span className="badge bg-light text-dark border">
            ✈️ {bank.scores.benefits_by_category.entretencion}
          </span>
        )}
      </div>
    );
  } else {
    scoreDisplay = `${bank.scores.global_service} ${t(
      "podium.metric.service_pts"
    )}`;
  }

  return (
    <tr>
      <td className="text-center fw-bold text-secondary fs-5">#{index + 1}</td>
      <td>
        <div className="d-flex align-items-center py-2">
          {bank.logo_url ? (
            <img
              src={bank.logo_url}
              alt={bank.name}
              className="rounded-circle me-3 border shadow-sm"
              style={{
                width: "48px",
                height: "48px",
                objectFit: "contain",
                backgroundColor: "white",
              }}
            />
          ) : (
            <div
              className="rounded-circle bg-light shadow-sm d-flex align-items-center justify-content-center text-dark fw-bold me-3 border"
              style={{
                width: "48px",
                height: "48px",
                fontSize: "1.2rem",
              }}
            >
              {bank.name.substring(0, 2).toUpperCase()}
            </div>
          )}
          <span className="fw-bold text-dark fs-5">{bank.name}</span>
        </div>
      </td>
      <td className="text-end fw-bold text-danger fs-5">{scoreDisplay}</td>
    </tr>
  );
}
