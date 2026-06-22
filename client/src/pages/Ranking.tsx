import { useState } from "react";
import { Link } from "wouter";
import { useRankings } from "../hooks/useRankings";
import { useLanguage } from "../i18n/LanguageContext";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import RankingRow from "../components/ranking/RankingRow";

export default function Ranking() {
  const { rankings, loading } = useRankings();
  const [category, setCategory] = useState<
    "stability" | "price" | "service" | "benefits"
  >("stability");
  const { t } = useLanguage();

  return (
    <div className="min-vh-100 bg-light d-flex flex-column text-dark">
      <Navbar />

      <main className="flex-grow-1 container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="fw-bolder text-dark mb-1">{t("ranking.title")}</h1>
            <p className="text-secondary mb-0">{t("ranking.subtitle")}</p>
          </div>
          <Link
            href="/"
            className="btn btn-outline-secondary rounded-pill px-4 fw-bold"
          >
            {t("ranking.btn.back")}
          </Link>
        </div>

        <div className="bg-white rounded-4 shadow-sm border p-4">
          <div className="d-flex justify-content-center gap-2 flex-wrap mb-4">
            <button
              className={`btn rounded-pill px-4 ${
                category === "stability"
                  ? "btn-danger fw-bold"
                  : "btn-outline-secondary bg-white"
              }`}
              onClick={() => setCategory("stability")}
            >
              {t("podium.btn.stability")}
            </button>
            <button
              className={`btn rounded-pill px-4 ${
                category === "price"
                  ? "btn-danger fw-bold"
                  : "btn-outline-secondary bg-white"
              }`}
              onClick={() => setCategory("price")}
            >
              {t("podium.btn.price")}
            </button>
            <button
              className={`btn rounded-pill px-4 ${
                category === "service"
                  ? "btn-danger fw-bold"
                  : "btn-outline-secondary bg-white"
              }`}
              onClick={() => setCategory("service")}
            >
              {t("podium.btn.service")}
            </button>
            <button
              className={`btn rounded-pill px-4 ${
                category === "benefits"
                  ? "btn-danger fw-bold"
                  : "btn-outline-secondary bg-white"
              }`}
              onClick={() => setCategory("benefits")}
            >
              {t("ranking.tab.benefits")}
            </button>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" role="status">
                <span className="visually-hidden">Cargando ranking...</span>
              </div>
            </div>
          ) : rankings ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th
                      className="text-center rounded-start"
                      style={{ width: "80px" }}
                    >
                      {t("ranking.col.rank")}
                    </th>
                    <th>{t("ranking.col.bank")}</th>
                    <th className="text-end rounded-end">
                      {t("ranking.col.score")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rankings[category].map((bank, index) => (
                    <RankingRow 
                      key={bank.id} 
                      bank={bank} 
                      index={index} 
                      category={category} 
                    />
                  ))}
                  {rankings[category].length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="text-center py-5 text-muted fw-medium"
                      >
                        {t("banks.no_data")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </main>

      <Footer />
    </div>
  );
}
