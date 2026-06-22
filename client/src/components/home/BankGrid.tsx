import BankCard from "../banks/BankCard";
import { useLanguage } from "../../i18n/LanguageContext";
import type { Bank, BankStatus } from "../../types";

interface Props {
  loading: boolean;
  banks: Bank[];
  sortedBanks: Bank[];
  statusMap: Map<string, BankStatus>;
  onReportClick: (bankId?: string) => void;
  onViewDetailsClick: (bank: Bank) => void;
}

export default function BankGrid({ loading, banks, sortedBanks, statusMap, onReportClick, onViewDetailsClick }: Props) {
  const { t } = useLanguage();

  return (
    <section className="container py-5">
      <h2 className="h3 fw-bold mb-4 text-dark border-start border-danger border-4 ps-3">
        {t("banks.title")}
      </h2>

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-danger" role="status">
            <span className="visually-hidden">Cargando bancos...</span>
          </div>
        </div>
      )}

      {!loading && banks.length === 0 && (
        <div className="alert alert-secondary text-center rounded-4 p-4">
          No hay bancos registrados todavía.
        </div>
      )}

      <div className="row g-4">
        {!loading && sortedBanks.map((bank) => {
          const bankStatus = statusMap.get(bank.id);
          return (
            <div className="col-12 col-md-6 col-lg-4" key={bank.id}>
              <BankCard
                bank={bank}
                status={bankStatus?.status}
                reportCount2h={bankStatus?.report_count}
                onReport={onReportClick}
                onViewDetails={onViewDetailsClick}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
