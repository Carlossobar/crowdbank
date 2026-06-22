import { useState, useEffect } from "react";
import type { Bank } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  bank: Bank | null;
  onShareBenefit?: () => void;
}

interface Benefit {
  id: string;
  description: string;
  month: number;
  year: number;
  category: string;
  created_at: string;
}

export default function BankDetailModal({ isOpen, onClose, bank, onShareBenefit }: Props) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"stats" | "benefits">("stats");
  const [benefits, setBenefits] = useState<Benefit[]>([]);
  const [loadingBenefits, setLoadingBenefits] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  useEffect(() => {
    if (!isOpen || !bank) return;
    if (activeTab === "benefits") {
      fetchBenefits();
    } else if (activeTab === "stats") {
      fetchStats();
    }
  }, [isOpen, bank, activeTab]);

  const fetchStats = async () => {
    if (!bank) return;
    setLoadingStats(true);
    try {
      const res = await fetch(`/api/banks/${bank.id}/stats`);
      const data = await res.json();
      if (data.data) setStats(data.data);
    } catch (err) {
      console.error("Error fetching stats", err);
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchBenefits = async () => {
    if (!bank) return;
    setLoadingBenefits(true);
    try {
      const res = await fetch(`/api/benefits?bank_id=${bank.id}&month=${currentMonth}&year=${currentYear}`);
      const data = await res.json();
      if (data.data) setBenefits(data.data);
    } catch (err) {
      console.error("Error fetching benefits", err);
    } finally {
      setLoadingBenefits(false);
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch(cat) {
      case "supermercados": return "🛒";
      case "restaurantes": return "🍔";
      case "salud": return "💊";
      case "retail": return "🛍️";
      case "entretencion": return "✈️";
      default: return "🎁";
    }
  };

  if (!isOpen || !bank) return null;

  return (
    <>
      <div className="modal-backdrop fade show"></div>
      <div className="modal fade show d-block" tabIndex={-1} role="dialog" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content rounded-4 border-0 shadow-lg">
            
            {/* Encabezado del Banco */}
            <div className="modal-header border-bottom-0 pb-0 bg-light rounded-top-4 align-items-center p-4">
              <div className="d-flex align-items-center gap-3">
                <img 
                  src={bank.logo_url} 
                  alt={bank.name} 
                  className="rounded-circle shadow-sm bg-white p-1 border"
                  style={{ width: "60px", height: "60px", objectFit: "contain" }}
                />
                <div>
                  <h4 className="modal-title fw-bolder text-dark mb-0">{bank.name}</h4>
                  <small className="text-secondary fw-bold">{t("detail.subtitle")}</small>
                </div>
              </div>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>

            {/* Pestañas de Navegación */}
            <div className="bg-light px-4 border-bottom">
              <ul className="nav nav-underline">
                <li className="nav-item">
                  <button 
                    className={`nav-link text-dark fw-bold pb-3 ${activeTab === 'stats' ? 'active border-danger border-bottom border-3 text-danger' : ''}`}
                    onClick={() => setActiveTab("stats")}
                  >
                    {t("detail.tab.stats")}
                  </button>
                </li>
                <li className="nav-item ms-3">
                  <button 
                    className={`nav-link text-dark fw-bold pb-3 ${activeTab === 'benefits' ? 'active border-danger border-bottom border-3 text-danger' : ''}`}
                    onClick={() => setActiveTab("benefits")}
                  >
                    {t("detail.tab.benefits")}
                  </button>
                </li>
              </ul>
            </div>

            <div className="modal-body p-4" style={{ minHeight: "350px" }}>
              
              {/* Tab: Estadísticas (Uptime y Calidad) */}
              {activeTab === "stats" && (
                <div className="row g-4 animate__animated animate__fadeIn">
                  <div className="col-md-6">
                    <div className="p-4 bg-light border rounded-4 text-center h-100 d-flex flex-column justify-content-center">
                      <h6 className="text-muted fw-bold mb-3 uppercase tracking-wide">{t("detail.uptime.title")}</h6>
                      
                      {loadingStats ? (
                        <div className="spinner-border text-danger mx-auto my-4" role="status"></div>
                      ) : (
                        <>
                          <div className="position-relative mx-auto" style={{ width: "120px", height: "120px" }}>
                            <svg viewBox="0 0 36 36" className="w-100 h-100">
                              <path
                                className="text-light"
                                strokeWidth="3"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                              <path
                                className={stats?.uptime < 90 ? "text-danger" : stats?.uptime < 98 ? "text-warning" : "text-success"}
                                strokeDasharray={`${stats?.uptime || 100}, 100`}
                                strokeWidth="3"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                            </svg>
                            <div className="position-absolute top-50 start-50 translate-middle">
                              <span className={`h3 fw-bolder ${stats?.uptime < 90 ? "text-danger" : stats?.uptime < 98 ? "text-warning" : "text-success"}`}>
                                {stats?.uptime || 100}%
                              </span>
                            </div>
                          </div>
                          <small className="text-secondary mt-3 mt-auto">{t("detail.uptime.source")} ({stats?.incidents || 0} incidentes mes)</small>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="col-md-6">
                    <div className="p-4 bg-light border rounded-4 h-100">
                      <h6 className="text-muted fw-bold mb-4 uppercase tracking-wide">{t("detail.metrics.title")}</h6>
                      
                      {loadingStats ? (
                        <div className="d-flex justify-content-center align-items-center h-100 pb-4">
                          <div className="spinner-border text-danger" role="status"></div>
                        </div>
                      ) : (
                        <div className="d-flex flex-column gap-3">
                          <div>
                            <div className="d-flex justify-content-between mb-1">
                              <span className="fw-bold fs-6">{t("detail.metrics.quality")}</span>
                              <span className="fw-bolder">{stats?.ux.quality_of_service_avg || 0}/5</span>
                            </div>
                            <div className="progress" style={{ height: "8px" }}>
                              <div className="progress-bar bg-warning" style={{ width: `${((stats?.ux.quality_of_service_avg || 0) / 5) * 100}%` }}></div>
                            </div>
                          </div>
                          <div>
                            <div className="d-flex justify-content-between mb-1">
                              <span className="fw-bold fs-6">{t("detail.metrics.price")}</span>
                              <span className="fw-bolder">{stats?.ux.fair_price_avg || 0}/5</span>
                            </div>
                            <div className="progress" style={{ height: "8px" }}>
                              <div className="progress-bar bg-info" style={{ width: `${((stats?.ux.fair_price_avg || 0) / 5) * 100}%` }}></div>
                            </div>
                          </div>
                          <div>
                            <div className="d-flex justify-content-between mb-1">
                              <span className="fw-bold fs-6 text-danger">{t("detail.metrics.unsub")}</span>
                              <span className="fw-bolder text-danger">{stats?.ux.unsubscribe_ease_avg || 0}/5</span>
                            </div>
                            <div className="progress" style={{ height: "8px" }}>
                              <div className="progress-bar bg-danger" style={{ width: `${((stats?.ux.unsubscribe_ease_avg || 0) / 5) * 100}%` }}></div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Beneficios */}
              {activeTab === "benefits" && (
                <div className="animate__animated animate__fadeIn">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bolder mb-0">{t("detail.benefits.title")}</h5>
                    <span className="badge bg-danger rounded-pill px-3 py-2">
                      Mes {currentMonth}/{currentYear}
                    </span>
                  </div>

                  {loadingBenefits ? (
                    <div className="text-center py-4">
                      <div className="spinner-border text-danger" role="status"></div>
                    </div>
                  ) : benefits.length === 0 ? (
                    <div className="alert alert-secondary text-center rounded-3">
                      {t("detail.benefits.no_data")}
                    </div>
                  ) : (
                    <div className="list-group mb-4 shadow-sm">
                      {benefits.map(b => (
                        <div key={b.id} className="list-group-item list-group-item-action d-flex gap-3 align-items-center py-3">
                          <div className="fs-3">{getCategoryIcon(b.category)}</div>
                          <div>
                            <p className="mb-0 fw-bold">{b.description}</p>
                            <small className="text-muted"><span className="badge bg-light text-dark border me-2">{t(`category.${b.category}`)}</span> {t("detail.benefits.reported")}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Botón Añadir Beneficio */}
                  <div className="text-center mt-4">
                    <button 
                      className="btn btn-outline-danger px-4 fw-bold rounded-pill shadow-sm" 
                      type="button"
                      onClick={onShareBenefit}
                    >
                      {t("home.btn.share_benefit")}
                    </button>
                  </div>
                </div>
              )}
            </div>
            
          </div>
        </div>
      </div>
    </>
  );
}
