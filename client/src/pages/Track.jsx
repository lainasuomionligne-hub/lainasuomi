import { useEffect, useState } from "react";
import { api } from "../api";
import SiteFooter from "../components/SiteFooter";
import usePageTitle from "../hooks/usePageTitle";
import "./Track.css";

const progressSteps = ["En attente", "En cours", "Décision"];

function Track() {
  usePageTitle("Suivi de dossier | LainaSuomi");
  const [loanId, setLoanId] = useState("");
  const [email, setEmail] = useState("");
  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errorType, setErrorType] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const dossier = params.get("dossier");
    const emailFromQuery = params.get("email");
    if (dossier) setLoanId(dossier);
    if (emailFromQuery) setEmail(emailFromQuery);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setErrorType("");
    setLoan(null);
    setLoading(true);

    try {
      const response = await api.get(
        `/api/loans/${encodeURIComponent(loanId.trim())}`,
        { params: { email: email.trim() } }
      );
      setLoan(response.data.loan);
    } catch (requestError) {
      if (!requestError.response) {
        setErrorType("connection");
        setError("Le service de suivi est momentanément indisponible.");
      } else if (requestError.response.status === 503) {
        setErrorType("connection");
        setError("La base de données est temporairement indisponible. Réessayez dans quelques instants.");
      } else if (requestError.response.status === 404) {
        setErrorType("not-found");
        setError("Aucun dossier ne correspond à ces informations.");
      } else {
        setErrorType("generic");
        setError(requestError.response.data?.message || "Une erreur est survenue.");
      }
    } finally {
      setLoading(false);
    }
  };

  const currentStep = !loan
    ? -1
    : loan.status === "En attente"
      ? 0
      : loan.status === "En cours"
        ? 1
        : 2;

  return (
    <main className="track-page">
      <nav className="track-nav">
        <a className="brand" href="/">
          <span className="brand-mark">L</span>
          <span>Laina<span>Suomi</span></span>
        </a>
        <a href="/demande">Nouvelle demande</a>
      </nav>

      <section className="track-container">
        <header className="track-header">
          <span className="loan-badge">ESPACE DEMANDEUR</span>
          <h1>Suivez votre dossier.</h1>
          <p>Retrouvez l'état de votre demande avec votre numéro de dossier et l'e-mail utilisé lors de l'envoi.</p>
        </header>

        <form className="track-form" onSubmit={handleSubmit}>
          <div className="track-field">
            <label htmlFor="loan-id">Numéro de dossier</label>
            <input id="loan-id" value={loanId} onChange={(event) => setLoanId(event.target.value)} placeholder="Ex. 66f2..." required />
          </div>
          <div className="track-field">
            <label htmlFor="track-email">Adresse e-mail</label>
            <input id="track-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="vous@exemple.com" required />
          </div>
          {error && (
            <div className={`track-error ${errorType}`} role="alert">
              <strong>{errorType === "connection" ? "Service indisponible" : "Vérifiez vos informations"}</strong>
              <span>{error}</span>
              {errorType === "connection" && <button type="button" onClick={handleSubmit}>Réessayer</button>}
            </div>
          )}
          <button className="track-submit" type="submit" disabled={loading}>
            {loading ? "Recherche en cours..." : "Consulter mon dossier"}
          </button>
        </form>

        {loan && (
          <section className="track-result" aria-live="polite">
            <div className="track-result-top">
              <div>
                <span>Dossier de financement</span>
                <h2>{loan.full_name}</h2>
              </div>
              <strong className={`track-status ${loan.status === "Refusé" ? "rejected" : loan.status === "Approuvé" ? "approved" : ""}`}>
                {loan.status}
              </strong>
            </div>
            <div className="track-summary">
              <div><span>Montant demandé</span><strong>{Number(loan.amount).toLocaleString("fr-FR")} EUR</strong></div>
              <div><span>Durée</span><strong>{loan.duration} mois</strong></div>
              <div><span>Référence</span><strong>{loan._id}</strong></div>
            </div>
            <div className="track-progress">
              {progressSteps.map((status, index) => {
                const reached = index <= currentStep;
                const decisionClass =
                  index === 2 && loan.status === "Refusé"
                    ? "reached rejected"
                    : index === 2 && loan.status === "Approuvé"
                      ? "reached approved"
                      : reached
                        ? "reached"
                        : "";
                const label =
                  index === 2 && (loan.status === "Approuvé" || loan.status === "Refusé")
                    ? loan.status
                    : status;

                return (
                  <div className={decisionClass} key={status}>
                    <span>{index + 1}</span>
                    <small>{label}</small>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </section>
      <SiteFooter />
    </main>
  );
}

export default Track;
