import { useEffect, useState } from "react";
import axios from "axios";
import "./Track.css";
import { API_URL } from "../config";

const statusSteps = ["En attente", "En cours", "Approuvé", "Refusé"];

function Track() {
  const [loanId, setLoanId] = useState("");
  const [email, setEmail] = useState("");
  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errorType, setErrorType] = useState("");

  useEffect(() => {
    const dossier = new URLSearchParams(window.location.search).get("dossier");
    if (dossier) {
      setLoanId(dossier);
    }
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setErrorType("");
    setLoan(null);
    setLoading(true);

    try {
      const response = await axios.get(
        `${API_URL}/api/loans/${encodeURIComponent(loanId.trim())}`,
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

  const currentStep = loan
    ? statusSteps.indexOf(loan.status)
    : -1;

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
              <strong className="track-status">{loan.status}</strong>
            </div>
            <div className="track-summary">
              <div><span>Montant demandé</span><strong>{Number(loan.amount).toLocaleString("fr-FR")} EUR</strong></div>
              <div><span>Durée</span><strong>{loan.duration} mois</strong></div>
              <div><span>Référence</span><strong>{loan._id}</strong></div>
            </div>
            <div className="track-progress">
              {statusSteps.map((status, index) => <div className={index <= currentStep ? "reached" : ""} key={status}><span>{index + 1}</span><small>{status}</small></div>)}
            </div>
          </section>
        )}
      </section>
    </main>
  );
}

export default Track;
