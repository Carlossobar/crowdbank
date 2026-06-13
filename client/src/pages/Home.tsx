import { useState, useEffect } from "react";
import LoginButton from "../components/LoginButton";

interface Bank {
  id: string;
  name: string;
  logo_url: string;
}

export default function Home() {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch banks from our Hono API
    fetch("/api/banks")
      .then((res) => res.json())
      .then((data) => {
        setBanks(data.data || []);
      })
      .catch((err) => console.error("Error fetching banks:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
        <div className="container">
          <a className="navbar-brand fw-bold" href="/">🏦 Bot Auditor</a>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <a className="nav-link active" href="/">Inicio</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">Reportar Caída</a>
              </li>
              <li className="nav-item">
                <LoginButton
                  supabaseUrl={import.meta.env.VITE_SUPABASE_URL || ""}
                  supabaseAnonKey={import.meta.env.VITE_SUPABASE_ANON_KEY || ""}
                />
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <div className="container mt-5">
        <div className="row align-items-center">
          <div className="col-md-6 text-center text-md-start">
            <h1 className="display-4 fw-bold text-dark">Monitorea tu Banco</h1>
            <p className="lead text-muted mt-3">
              Revisa en tiempo real el estado de los servicios bancarios en Chile,
              evalúa tu experiencia y compara qué banco te ofrece más beneficios.
            </p>

            <div className="row mt-5">
              <h2 className="h4 text-secondary mb-4"> Bancos Auditados</h2>
              {loading && <div className="text-center"><div className="spinner-border text-primary" /></div>}
              {!loading && banks.map((bank) => (
                <div className="col-md-4 mb-4" key={bank.id}>
                  <div className="card shadow-sm border-0 h-100">
                    <div className="card-body d-flex align-items-center">
                      {bank.logo_url ? (
                        <img
                          src={bank.logo_url}
                          alt={bank.name}
                          style={{ width: "40px", height: "40px", objectFit: "contain" }}
                          className="me-3"
                        />
                      ) : (
                        <div
                          className="bg-light rounded text-center d-flex align-items-center justify-content-center me-3"
                          style={{ width: "40px", height: "40px", fontSize: "20px" }}
                        >
                          🏦
                        </div>
                      )}
                      <h5 className="card-title fw-bold mb-0">{bank.name}</h5>
                    </div>
                    <div className="card-footer bg-transparent border-0 pb-3">
                      <small className="text-muted">Última auditoría: hace 5 min</small>
                      <span className="badge bg-danger rounded-pill ms-2">1 Fallo</span>
                    </div>
                  </div>
                </div>
              ))}

              {!loading && banks.length === 0 && (
                <div className="alert alert-warning text-center">
                  No hay bancos registrados todavía. Por favor añade uno en Supabase.
                </div>
              )}
            </div>

            <div className="mt-4">
              <button className="btn btn-danger btn-lg me-3 px-4 shadow-sm">
                Reportar Problema
              </button>
              <button className="btn btn-outline-primary btn-lg px-4 bg-white">
                Ver Ranking
              </button>
            </div>
          </div>

          <div className="col-md-6 mt-5 mt-md-0 text-center">
            {/* Placeholder until we implement the Live Semaphore status */}
            <div className="bg-white p-5 rounded-4 shadow-sm border border-light">
              <h3 className="text-success fw-bold">12 Bancos Operativos</h3>
              <p className="text-muted">Actualizado hace unos instantes basados en la comunidad.</p>
              <div className="spinner-grow text-success" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
