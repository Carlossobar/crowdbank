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
  onSuccess?: () => void;
}

export default function ShareBenefitModal({ isOpen, onClose, banks, preselectedBankId, onSuccess }: Props) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [bankId, setBankId] = useState(preselectedBankId || "");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  useEffect(() => {
    if (preselectedBankId) setBankId(preselectedBankId);
  }, [preselectedBankId]);

  const handleSubmit = async () => {
    if (!bankId || !category || !description.trim()) {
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

      const res = await fetch("/api/benefits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          bank_id: bankId,
          month: currentMonth,
          year: currentYear,
          category,
          description: description.trim(),
        }),
      });

      if (res.ok) {
        setBankId(preselectedBankId || "");
        setCategory("");
        setDescription("");
        onClose();
        if (onSuccess) onSuccess();
        showToast(t("toast.success.benefit") || "Beneficio compartido exitosamente", "success");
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

  const categories = [
    { key: "supermercados", label: t("category.supermercados") },
    { key: "restaurantes", label: t("category.restaurantes") },
    { key: "salud", label: t("category.salud") },
    { key: "retail", label: t("category.retail") },
    { key: "entretencion", label: t("category.entretencion") },
  ];

  if (!isOpen) return null;

  return (
    <>
      <div className="modal-backdrop fade show"></div>
      <div className="modal fade show d-block" tabIndex={-1} role="dialog" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content rounded-4 border-0 shadow-lg">
            <div className="modal-header border-bottom-0 pb-0">
              <h5 className="modal-title fw-bold text-success">{t("modal.share_benefit.title")}</h5>
              <button type="button" className="btn-close" onClick={onClose} disabled={loading}></button>
            </div>

            <div className="modal-body py-4">
              <p className="text-muted small mb-4">{t("modal.share_benefit.desc")}</p>
              
              {!preselectedBankId && (
                <div className="mb-4">
                  <label className="form-label fw-bold text-secondary">{t("modal.share_benefit.bank_label")}</label>
                  <select className="form-select form-select-lg" value={bankId} onChange={(e) => setBankId(e.target.value)}>
                    <option value="">{t("report.select_placeholder")}</option>
                    {banks.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="mb-4">
                <label className="form-label fw-bold text-secondary">{t("modal.share_benefit.category_label")}</label>
                <select className="form-select form-select-lg mb-3" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">-- Selecciona --</option>
                  {categories.map((opt) => (
                    <option key={opt.key} value={opt.key}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="form-label fw-bold text-secondary">{t("modal.share_benefit.desc_label")}</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                ></textarea>
              </div>

            </div>

            <div className="modal-footer border-top-0 pt-0">
              <button type="button" className="btn btn-light rounded-pill px-4" onClick={onClose} disabled={loading}>
                {t("report.btn.cancel")}
              </button>
              <button type="button" className="btn btn-success rounded-pill px-4 fw-bold shadow-sm" onClick={handleSubmit} disabled={loading || !bankId || !category || !description.trim()}>
                {loading ? <span className="spinner-border spinner-border-sm me-2" role="status"></span> : null}
                {t("modal.share_benefit.submit")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
