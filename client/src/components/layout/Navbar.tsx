import { Link } from "wouter";
import { useLanguage } from "../../i18n/LanguageContext";
import LoginButton from "../LoginButton";

interface Props {
  onReportClick?: () => void;
}

export default function Navbar({ onReportClick }: Props) {
  const { t, language, setLanguage } = useLanguage();

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm border-bottom py-3">
      <div className="container">
        <Link href="/" className="navbar-brand fw-bold text-danger d-flex align-items-center">
          <span className="fs-3 me-2"></span> CrowdBank
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center">
            <li className="nav-item me-3">
              <Link href="/" className="nav-link active fw-medium">
                {t("navbar.home")}
              </Link>
            </li>
            {onReportClick && (
              <li className="nav-item me-3">
                <button
                  className="btn btn-link nav-link fw-medium text-danger"
                  onClick={onReportClick}
                >
                  {t("navbar.report")}
                </button>
              </li>
            )}
            <li className="nav-item me-3 d-flex align-items-center">
              <button
                className={`btn btn-sm ${
                  language === "es" ? "btn-dark" : "btn-outline-dark"
                }`}
                onClick={() => setLanguage("es")}
              >
                ES
              </button>
              <button
                className={`btn btn-sm ms-1 ${
                  language === "en" ? "btn-dark" : "btn-outline-dark"
                }`}
                onClick={() => setLanguage("en")}
              >
                EN
              </button>
            </li>
            <li className="nav-item">
              <LoginButton />
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
