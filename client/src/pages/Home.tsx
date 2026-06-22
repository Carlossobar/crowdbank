import { useMemo, useState } from "react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import HeroSection from "../components/home/HeroSection";
import BankGrid from "../components/home/BankGrid";
import BankDetailModal from "../components/banks/BankDetailModal";
import ReportIncidentModal from "../components/forms/ReportIncidentModal";
import UXEvaluationModal from "../components/forms/UXEvaluationModal";
import ShareBenefitModal from "../components/forms/ShareBenefitModal";
import { useBanks } from "../hooks/useBanks";
import { useBankStatuses } from "../hooks/useBankStatuses";

export default function Home() {
  const { banks, loading } = useBanks();
  const { statuses } = useBankStatuses();

  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isEvalOpen, setIsEvalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isShareBenefitOpen, setIsShareBenefitOpen] = useState(false);
  const [preselectedBankId, setPreselectedBankId] = useState<string | undefined>();
  const [selectedBank, setSelectedBank] = useState<any>(null);

  const handleReport = (bankId?: string) => {
    setPreselectedBankId(bankId);
    setIsReportOpen(true);
  };

  const handleEvaluate = () => {
    setIsEvalOpen(true);
  };

  const handleViewDetails = (bank: any) => {
    setSelectedBank(bank);
    setIsDetailOpen(true);
  };

  const handleShareBenefit = (bankId?: string) => {
    setPreselectedBankId(bankId);
    setIsShareBenefitOpen(true);
  };

  const statusMap = new Map(statuses.map((s) => [s.bank_id, s]));
  const statusPriority = { down: 0, warning: 1, operational: 2 };

  const sortedBanks = useMemo(() => {
    return [...banks].sort((a, b) => {
      const statusA = statusMap.get(a.id)?.status || "operational";
      const statusB = statusMap.get(b.id)?.status || "operational";
      if (statusA !== statusB) {
        return statusPriority[statusA] - statusPriority[statusB];
      }
      const countA = statusMap.get(a.id)?.report_count || 0;
      const countB = statusMap.get(b.id)?.report_count || 0;
      return countB - countA;
    });
  }, [banks, statuses]);

  return (
    <div className="min-vh-100 bg-light d-flex flex-column text-dark">
      <Navbar onReportClick={() => handleReport()} />

      <main className="flex-grow-1">
        <HeroSection 
          onEvaluateClick={handleEvaluate} 
          onShareBenefitClick={() => handleShareBenefit()} 
        />

        <BankGrid
          loading={loading}
          banks={banks}
          sortedBanks={sortedBanks}
          statusMap={statusMap}
          onReportClick={handleReport}
          onViewDetailsClick={handleViewDetails}
        />
      </main>

      <Footer />

      {/* Modals */}
      <ReportIncidentModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        banks={banks}
        preselectedBankId={preselectedBankId}
      />
      <UXEvaluationModal
        isOpen={isEvalOpen}
        onClose={() => setIsEvalOpen(false)}
        banks={banks}
      />
      <BankDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        bank={selectedBank}
        onShareBenefit={() => {
          setIsDetailOpen(false);
          handleShareBenefit(selectedBank?.id);
        }}
      />
      <ShareBenefitModal
        isOpen={isShareBenefitOpen}
        onClose={() => setIsShareBenefitOpen(false)}
        banks={banks}
        preselectedBankId={preselectedBankId}
      />
    </div>
  );
}
