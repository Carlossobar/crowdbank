import type { Session } from "@supabase/supabase-js";
import { useState, useEffect } from "react";
import { supabase } from "../utils/supabase";
import { useLanguage } from "../i18n/LanguageContext";
import { useToast } from "../contexts/ToastContext";

export default function LoginButton() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  // Save the current session state
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    // Request current session from supabase
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin, // Redirect back to current page after login
      },
    });

    if (error) {
      console.error("Error iniciando sesión:", error.message);
      showToast(t("login.alert.error"), "error");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (session) {
    return (
      <div className="d-flex align-items-center">
        <span className="text-dark fw-bold me-3"> {t("login.greeting")} {session.user.user_metadata.full_name}</span>
        <button onClick={handleLogout} className="btn btn-outline-danger btn-sm fw-bold">
          {t("login.btn.logout")}
        </button>
      </div>
    );
  }

  return (
    <button onClick={handleLogin} className="btn btn-danger ms-2 text-white fw-bold shadow-sm">
      <img
        src="https://www.google.com/favicon.ico"
        alt="Google Logo"
        style={{ width: "16px", height: "16px", marginRight: "8px", marginBottom: "2px" }}
      />
      {t("login.btn.login")}
    </button>
  );
}
