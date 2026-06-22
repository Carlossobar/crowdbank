import { Link } from "wouter";
import { useLanguage } from "../../i18n/LanguageContext";

interface Props {
  onEvaluateClick: () => void;
  onShareBenefitClick: () => void;
}

export default function HeroSection({ onEvaluateClick, onShareBenefitClick }: Props) {
  const { t } = useLanguage();

  return (
    <section className="bg-white border-bottom py-5">
      <div className="container text-center py-5">
        <h1 className="display-4 fw-bolder mb-3 text-dark">
          {t("hero.title1")}{" "}
          <span className="text-danger">{t("hero.title2")}</span>
        </h1>
        <p
          className="lead text-secondary mx-auto mb-5"
          style={{ maxWidth: "700px" }}
        >
          {t("hero.subtitle")}
        </p>
        <div className="d-flex justify-content-center gap-3 flex-wrap mb-3">
          <button
            className="btn btn-danger btn-lg fw-bold px-4 rounded-pill shadow-sm"
            onClick={onEvaluateClick}
          >
            {t("hero.btn.evaluate")}
          </button>
          <button
            className="btn btn-danger btn-lg fw-bold px-4 rounded-pill shadow-sm"
            onClick={onShareBenefitClick}
          >
            {t("home.btn.share_benefit")}
          </button>
        </div>
        <div className="d-flex justify-content-center gap-3 flex-wrap">
          <Link
            href="/ranking"
            className="btn btn-outline-dark fw-bold px-4 rounded-pill"
          >
            {t("hero.btn.ranking")}
          </Link>
          <Link
            href="/ranking"
            className="btn btn-outline-dark fw-bold px-4 rounded-pill"
          >
            {t("home.btn.benefits_summary")}
          </Link>
        </div>
      </div>
    </section>
  );
}
