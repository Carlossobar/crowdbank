import type { Bank } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";

export type BankHealthStatus = "operational" | "warning" | "down";

interface Props {
  bank: Bank;
  status?: BankHealthStatus;
  reportCount2h?: number;
  onReport?: (bankId: string) => void;
  onViewDetails?: (bank: Bank) => void;
}

export default function BankCard({
  bank,
  status = "operational",
  reportCount2h = 0,
  onReport,
  onViewDetails,
}: Props) {
  const { t } = useLanguage();
  
  const isDown = status === "down";
  const isWarning = status === "warning";
  const hasIssues = isDown || isWarning;

  // Dynamic classes based on status
  let badgeClass = "bg-success";
  let badgeText = t("card.status.operational");
  let btnClass = "btn-outline-secondary";

  if (isDown) {
    badgeClass = "bg-danger";
    badgeText = t("card.status.down");
    btnClass = "btn-danger fw-bold";
  } else if (isWarning) {
    badgeClass = "bg-warning text-dark";
    badgeText = t("card.status.warning");
    btnClass = "btn-warning fw-bold";
  }

  return (
    <div
      className={`card shadow-sm border-0 rounded-4 mb-3 ${
        isDown ? "border border-danger border-opacity-25" : ""
      }`}
      style={{
        borderLeft: `4px solid ${
          isDown ? "#dc3545" : isWarning ? "#ffc107" : "#198754"
        } !important`,
        cursor: onViewDetails ? "pointer" : "default",
        transition: "transform 0.2s"
      }}
      onClick={(e) => {
        // Prevent click if we click the report button
        if ((e.target as HTMLElement).closest('button')) return;
        if (onViewDetails) onViewDetails(bank);
      }}
      onMouseEnter={(e) => {
        if (onViewDetails) e.currentTarget.style.transform = "scale(1.02)";
      }}
      onMouseLeave={(e) => {
        if (onViewDetails) e.currentTarget.style.transform = "scale(1)";
      }}
    >
      <div className="card-body p-4">
        {/* Top row: icon + name + status */}
        <div className="d-flex align-items-center mb-3">
          {bank.logo_url ? (
            <img
              src={bank.logo_url}
              alt={`Logo de ${bank.name}`}
              className="rounded"
              style={{ width: "48px", height: "48px", objectFit: "contain" }}
            />
          ) : (
            <div
              className={`rounded d-flex align-items-center justify-content-center fs-4 ${
                isDown
                  ? "bg-danger-subtle text-danger"
                  : isWarning
                  ? "bg-warning-subtle text-warning-emphasis"
                  : "bg-light text-secondary"
              }`}
              style={{ width: "48px", height: "48px" }}
            >
              🏦
            </div>
          )}
          <div className="ms-3 flex-grow-1 min-vw-0">
            <h5 className="card-title fw-bold text-truncate mb-0">
              {bank.name}
            </h5>
            <small className="text-muted">
              {reportCount2h > 0
                ? `${reportCount2h} ${t("card.incidents")}`
                : t("card.no_incidents")}
            </small>
          </div>
        </div>

        {/* Status chip & Action */}
        <div className="d-flex align-items-center justify-content-between mt-2">
          <span className={`badge rounded-pill px-3 py-2 ${badgeClass}`}>
            {badgeText}
          </span>

          {onReport && (
            <button
              className={`btn btn-sm px-3 ${btnClass}`}
              onClick={() => onReport(bank.id)}
            >
              {hasIssues ? t("card.btn.report") : t("card.btn.report_normal")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
