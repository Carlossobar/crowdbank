import { useLanguage } from "../../i18n/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-white border-top py-4 text-center text-muted mt-auto">
      <div className="container">
        <small>{t("footer.text")}</small>
      </div>
    </footer>
  );
}
