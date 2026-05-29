import LoginButton from "../islands/LoginButton.tsx";
import {getBanks} from "../utils/db.ts";

export default async function Home() {
  const banks = await getBanks();
  console.log("Bancos recibidos de Supabase:", banks);
  return (
    <>
      <nav class="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
        <div class="container">
          <a class="navbar-brand fw-bold" href="/">🏦 Bot Auditor</a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="navbarNav">
            <ul class="navbar-nav ms-auto">
              <li class="nav-item">
                <a class="nav-link active" href="/">Inicio</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" href="#">Reportar Caída</a>
              </li>
              <li class="nav-item">
                <LoginButton
                supabaseUrl={Deno.env.get("SUPABASE_URL") || ""}
                supabaseAnonKey={Deno.env.get("SUPABASE_ANON_KEY") || ""} />
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <div class="container mt-5">
        <div class="row align-items-center">
          <div class="col-md-6 text-center text-md-start">
            <h1 class="display-4 fw-bold text-dark">Monitorea tu Banco</h1>
            <p class="lead text-muted mt-3">
              Revisa en tiempo real el estado de los servicios bancarios en Chile, 
              evalúa tu experiencia y compara qué banco te ofrece más beneficios.
            </p>
<div class = "row mt-5">
  <h2 class="h4 text-secondary mb-4"> Bancos Auditados</h2>
  {banks.map((bank) => (
    <div class="col-md-4 mb-4" key={bank.id}>
      <div class = "card shadow-sm border-0 h-100">
        <div class="card-body d-flex align-items-center">
          {bank.logo_url ? (
            <img src={bank.logo_url} alt={bank.name} 
            style="width: 40px; height: 40px; object-fit:contain;" class="me-3"/>
          ): (
            <div class="bg-light rounded text-center d-flex align-items-center justify-content-center me-3" style="width: 40px; height: 40px; font-size: 20px;">
              🏦
              </div>
          )}
          <h5 class="card-title fw-bold mb-0">{bank.name}</h5>
          </div>
          <div class="card-footer bg-transparent border-0 pb-3">
            <small class="text-muted">Última auditoría: hace 5 min</small>
            <span class="badge bg-danger rounded-pill ms-2">1 Fallo</span>
          </div>
        </div>
      </div>
  ))}

  {banks.length === 0 && (
      <div class="alert alert-warning text-center">
        No hay bancos registrados todavía. Por favor añade uno en Supabase.
      </div>
  )}
</div>

            <div class="mt-4">
              <button class="btn btn-danger btn-lg me-3 px-4 shadow-sm">
                Reportar Problema
              </button>
              <button class="btn btn-outline-primary btn-lg px-4 bg-white">
                Ver Ranking
              </button>
            </div>
          </div>
          
          <div class="col-md-6 mt-5 mt-md-0 text-center">
            {/* Aquí luego pondremos alguna imagen o gráfico, por ahora usamos un placeholder de Bootstrap */}
            <div class="bg-white p-5 rounded-4 shadow-sm border border-light">
              <h3 class="text-success fw-bold">12 Bancos Operativos</h3>
              <p class="text-muted">Actualizado hace unos instantes basados en la comunidad.</p>
              <div class="spinner-grow text-success" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
