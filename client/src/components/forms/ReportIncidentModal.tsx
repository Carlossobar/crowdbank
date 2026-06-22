import { useState, useEffect } from "react";
import type { Bank } from "../../types";
import { supabase } from "../../utils/supabase";
import { useLanguage } from "../../i18n/LanguageContext";
import { useToast } from "../../contexts/ToastContext";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  banks: Bank[];
  preselectedBankId?: string;
}

export default function ReportIncidentModal({ isOpen, onClose, banks, preselectedBankId }: Props) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [bankId, setBankId] = useState(preselectedBankId || "");
  const [serviceType, setServiceType] = useState("");
  const [description, setDescription] = useState("");
  const [showDescription, setShowDescription] = useState(false);

  useEffect(() => {
    if (preselectedBankId) setBankId(preselectedBankId);
  }, [preselectedBankId]);

  const handleSubmit = async () => {
    if (!bankId || !serviceType) {
      showToast(t("report.alert.select"), "error");
      return;
    }

    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        showToast(t("report.alert.login"), "error");
        setLoading(false);
        return;
      }

      const res = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          bank_id: bankId,
          service_type: serviceType,
          description: showDescription ? description : undefined,
        }),
      });

      if (res.ok) {
        setBankId("");
        setServiceType("");
        setDescription("");
        setShowDescription(false);
        onClose();
        showToast(t("toast.success.report"), "success");
      } else {
        const err = await res.json();
        showToast(`Error: ${err.error}`, "error");
      }
    } catch (err) {
      console.error(err);
      showToast(t("report.alert.error"), "error");
    } finally {
      setLoading(false);
    }
  };

  const serviceOptions = [
    { key: "web", icon: "🌐", label: t("report.service.web") },
    { key: "app", icon: "📱", label: t("report.service.app") },
    { key: "cajero", icon: "🏧", label: t("report.service.atm") },
  ];

  if (!isOpen) return null;

  return (
    <>
      <div className="modal-backdrop fade show"></div>
      <div className="modal fade show d-block" tabIndex={-1} role="dialog" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content rounded-4 border-0 shadow-lg">
            <div className="modal-header border-bottom-0 pb-0">
              <h5 className="modal-title fw-bold text-danger">{t("report.title")}</h5>
              <button type="button" className="btn-close" onClick={onClose} disabled={loading}></button>
            </div>

            <div className="modal-body py-4">
              {!preselectedBankId && (
                <div className="mb-4">
                  <label className="form-label fw-bold text-secondary">{t("report.select_bank")}</label>
                  <select className="form-select form-select-lg" value={bankId} onChange={(e) => setBankId(e.target.value)}>
                    <option value="">{t("report.select_placeholder")}</option>
                    {banks.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="mb-4">
                <label className="form-label fw-bold text-secondary">{t("report.service_label")}</label>
                <div className="d-flex gap-2 justify-content-between">
                  {serviceOptions.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      className={`btn w-100 py-3 rounded-3 border ${serviceType === opt.key ? "btn-danger fw-bold shadow-sm" : "btn-light text-secondary"}`}
                      onClick={() => setServiceType(opt.key)}
                    >
                      <div className="fs-3 mb-1">{opt.icon}</div>
                      <small className="d-block">{opt.label}</small>
                    </button>
                  ))}
                </div>
              </div>

              {!showDescription ? (
                <button type="button" className="btn btn-link text-decoration-none p-0 text-muted" onClick={() => setShowDescription(true)}>
                  {t("report.add_detail")}
                </button>
              ) : (
                <div>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder={t("report.detail_placeholder")}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    autoFocus
                  ></textarea>
                </div>
              )}
            </div>

            <div className="modal-footer border-top-0 pt-0">
              <button type="button" className="btn btn-light rounded-pill px-4" onClick={onClose} disabled={loading}>
                {t("report.btn.cancel")}
              </button>
              <button type="button" className="btn btn-danger rounded-pill px-4 fw-bold shadow-sm" onClick={handleSubmit} disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm me-2" role="status"></span> : null}
                {t("report.btn.submit")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
