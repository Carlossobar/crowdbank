import { useState } from "react";
import type { Bank } from "../../types";
import { supabase } from "../../utils/supabase";
import { useLanguage } from "../../i18n/LanguageContext";
import { useToast } from "../../contexts/ToastContext";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  banks: Bank[];
}

export default function UXEvaluationModal({ isOpen, onClose, banks }: Props) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [bankId, setBankId] = useState("");
  const [usability, setUsability] = useState("3");
  const [accessibility, setAccessibility] = useState("3");
  const [unsubscribeEase, setUnsubscribeEase] = useState("3");
  const [quality, setQuality] = useState("3");
  const [price, setPrice] = useState("3");

  const handleSubmit = async () => {
    if (!bankId) {
      showToast(t("eval.alert.select"), "error");
      return;
    }

    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        showToast(t("eval.alert.login"), "error");
        setLoading(false);
        return;
      }

      const res = await fetch("/api/ux-evaluations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          bank_id: bankId,
          usability_score: parseInt(usability),
          accessibility_score: parseInt(accessibility),
          unsubscribe_ease_score: parseInt(unsubscribeEase),
          quality_of_service_score: parseInt(quality),
          fair_price_score: parseInt(price),
        }),
      });

      if (res.ok) {
        setBankId("");
        setUsability("3");
        setAccessibility("3");
        setUnsubscribeEase("3");
        setQuality("3");
        setPrice("3");
        onClose();
        showToast(t("toast.success.eval"), "success");
      } else {
        const err = await res.json();
        showToast(`Error: ${err.error}`, "error");
      }
    } catch (err) {
      console.error(err);
      showToast(t("eval.alert.error"), "error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="modal-backdrop fade show"></div>
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      >
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
          <div className="modal-content rounded-4 border-0 shadow-lg">
            <div className="modal-header border-bottom-0 pb-0">
              <h5 className="modal-title fw-bold">
                ⭐ {t("eval.title").replace("⭐ ", "")}
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                disabled={loading}
              >
              </button>
            </div>

            <div className="modal-body py-4">
              <div className="mb-4">
                <label className="form-label fw-bold text-secondary">
                  {t("eval.select_bank")}
                </label>
                <select
                  className="form-select form-select-lg"
                  value={bankId}
                  onChange={(e) => setBankId(e.target.value)}
                >
                  <option value="">{t("eval.select_placeholder")}</option>
                  {banks.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label fw-medium text-muted mb-1">
                    {t("eval.usability")}
                  </label>
                  <input
                    type="range"
                    className="form-range"
                    min="1"
                    max="5"
                    value={usability}
                    onChange={(e) => setUsability(e.target.value)}
                    style={{ accentColor: "var(--bs-danger)" }}
                  />
                  <div className="text-center fw-bold text-danger">
                    {usability} / 5
                  </div>
                </div>

                <div className="col-sm-6">
                  <label className="form-label fw-medium text-muted mb-1">
                    {t("eval.quality")}
                  </label>
                  <input
                    type="range"
                    className="form-range"
                    min="1"
                    max="5"
                    value={quality}
                    onChange={(e) => setQuality(e.target.value)}
                    style={{ accentColor: "var(--bs-danger)" }}
                  />
                  <div className="text-center fw-bold text-danger">
                    {quality} / 5
                  </div>
                </div>

                <div className="col-sm-6">
                  <label className="form-label fw-medium text-muted mb-1">
                    {t("eval.accessibility")}
                  </label>
                  <input
                    type="range"
                    className="form-range"
                    min="1"
                    max="5"
                    value={accessibility}
                    onChange={(e) => setAccessibility(e.target.value)}
                    style={{ accentColor: "var(--bs-danger)" }}
                  />
                  <div className="text-center fw-bold text-danger">
                    {accessibility} / 5
                  </div>
                </div>

                <div className="col-sm-6">
                  <label className="form-label fw-medium text-muted mb-1">
                    {t("eval.price")}
                  </label>
                  <input
                    type="range"
                    className="form-range"
                    min="1"
                    max="5"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    style={{ accentColor: "var(--bs-danger)" }}
                  />
                  <div className="text-center fw-bold text-danger">
                    {price} / 5
                  </div>
                </div>

                <div className="col-12 mt-4">
                  <div className="p-3 bg-light rounded-3 border">
                    <label className="form-label fw-bold text-danger mb-0">
                      {t("eval.unsubscribe")}
                    </label>
                    <p className="text-muted small mb-2">
                      {t("eval.unsubscribe_help")}
                    </p>
                    <input
                      type="range"
                      className="form-range"
                      min="1"
                      max="5"
                      value={unsubscribeEase}
                      onChange={(e) => setUnsubscribeEase(e.target.value)}
                      style={{ accentColor: "var(--bs-danger)" }}
                    />
                    <div className="text-center fw-bold text-danger">
                      {unsubscribeEase} / 5
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer border-top-0 pt-0">
              <button
                type="button"
                className="btn btn-light rounded-pill px-4"
                onClick={onClose}
                disabled={loading}
              >
                {t("eval.btn.cancel")}
              </button>
              <button
                type="button"
                className="btn btn-danger rounded-pill px-4 fw-bold"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading
                  ? (
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                    >
                    </span>
                  )
                  : null}
                {t("eval.btn.submit")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
