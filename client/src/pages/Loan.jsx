import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api";
import SiteFooter from "../components/SiteFooter";
import usePageTitle from "../hooks/usePageTitle";
import "./Loan.css";

const initialForm = {
  full_name: "",
  email: "",
  phone: "",
  amount: "",
  duration: "",
  purpose: "",
  monthly_income: "",
  employment_status: "",
  address: "",
};

function Loan() {
  const [searchParams] = useSearchParams();
  usePageTitle("Demande de financement | LainaSuomi");
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submittedLoanId, setSubmittedLoanId] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const [fieldErrors, setFieldErrors] = useState([]);
  const [step, setStep] = useState(1);

  useEffect(() => {
    const amount = Number(searchParams.get("montant"));
    const duration = Number(searchParams.get("duree"));
    const validDurations = [3, 6, 12, 18, 24, 36];

    setForm((prev) => ({
      ...prev,
      amount:
        Number.isFinite(amount) && amount >= 100000 && amount <= 3000000
          ? String(amount)
          : prev.amount,
      duration: validDurations.includes(duration)
        ? String(duration)
        : prev.duration,
    }));
  }, [searchParams]);

  const stepFields = {
    1: ["full_name", "email", "phone", "address"],
    2: ["employment_status", "monthly_income"],
    3: ["amount", "duration", "purpose"],
  };

  const estimatedMonthly =
    form.amount && form.duration
      ? Math.round(
          (Number(form.amount) * (6.9 / 100 / 12)) /
            (1 - (1 + 6.9 / 100 / 12) ** -Number(form.duration))
        )
      : 0;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    setFieldErrors((fields) => fields.filter((field) => field !== name));
  };

  const continueToNextStep = () => {
    const missingField = stepFields[step].find(
      (field) => !String(form[field]).trim()
    );

    if (missingField) {
      setFieldErrors([missingField]);
      setError("Complétez les informations requises pour continuer.");
      return;
    }

    if (step === 1 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setFieldErrors(["email"]);
      setError("Saisissez une adresse e-mail valide.");
      return;
    }

    setError("");
    setStep((currentStep) => Math.min(currentStep + 1, 3));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setFieldErrors([]);

    if (
      !form.full_name ||
      !form.email ||
      !form.phone ||
      !form.amount ||
      !form.duration ||
      !form.purpose ||
      !form.monthly_income ||
      !form.employment_status ||
      !form.address
    ) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    const amount = Number(form.amount);
    const duration = Number(form.duration);
    const purposeLength = form.purpose.trim().length;

    if (amount < 100000 || amount > 3000000) {
      setFieldErrors(["amount"]);
      setError("Le montant doit être compris entre 100 000 et 3 000 000 EUR.");
      return;
    }

    if (![3, 6, 12, 18, 24, 36].includes(duration)) {
      setFieldErrors(["duration"]);
      setError("Sélectionnez une durée proposée.");
      return;
    }

    if (purposeLength < 10 || purposeLength > 1000) {
      setFieldErrors(["purpose"]);
      setError("Le motif doit contenir entre 10 et 1 000 caractères.");
      return;
    }

    setLoading(true);

    try {
  const response = await api.post("/api/loans", {
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      amount: Number(form.amount),
      duration: Number(form.duration),
      purpose: form.purpose.trim(),
      monthly_income: Number(form.monthly_income),
      employment_status: form.employment_status,
      address: form.address.trim(),
    });

  const loanId = response.data.loanId || response.data.loan?._id;
  setSubmittedLoanId(loanId || "");
  setSubmittedEmail(form.email.trim());
  setCopied(false);
  setMessage("Votre demande a été envoyée avec succès.");

  setForm(initialForm);
  setStep(1);
} catch (err) {
  if (err.response) {
    if (err.response.status === 422) {
      setFieldErrors(err.response.data?.fields || []);
    }
    setError(
      err.response.data?.message ||
        "Le serveur a refusé la demande."
    );
  } else if (err.code === "ECONNABORTED" || err.request) {
    setError(
      "Le service de demande est momentanément indisponible. Vérifiez votre connexion puis réessayez."
    );
  } else {
    setError("Une erreur est survenue.");
  }
} finally {
  setLoading(false);
}
  };

  return (
    <div className="loan-page">
      <nav className="loan-nav" aria-label="Navigation principale">
        <a className="brand" href="/">
          <span className="brand-mark">L</span>
          <span>Laina<span>Suomi</span></span>
        </a>

        <div className="nav-meta">
          <span className="secure-status">
            <span className="status-dot" /> Parcours sécurisé
          </span>
          <a href="/login">Espace équipe</a>
        </div>
      </nav>

      <div className="loan-container">

        <div className="loan-header">
          <span className="loan-badge">
            FINANCEMENT DIGITAL
          </span>

          <h1>Donnez de l'élan à vos projets.</h1>

          <p>
            Une demande simple, une réponse claire et un suivi
            transparent à chaque étape.
          </p>

          <div className="trust-row">
            <span><strong>01</strong> Simulation rapide</span>
            <span><strong>02</strong> Étude confidentielle</span>
            <span><strong>03</strong> Suivi du dossier</span>
          </div>
        </div>

        {message && (
          <div className="loan-message success">
            ✅ {message}
            {submittedLoanId && (
              <div className="loan-reference">
                <span>Numéro de dossier</span>
                <strong>{submittedLoanId}</strong>
                <small>Conservez cette référence : elle vous sera demandée pour le suivi.</small>
                <div className="loan-reference-actions">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(submittedLoanId);
                        setCopied(true);
                      } catch {
                        setCopied(false);
                      }
                    }}
                  >
                    {copied ? "Référence copiée" : "Copier la référence"}
                  </button>
                  <a
                    className="tracking-link"
                    href={`/suivi?dossier=${encodeURIComponent(submittedLoanId)}${
                      submittedEmail
                        ? `&email=${encodeURIComponent(submittedEmail)}`
                        : ""
                    }`}
                  >
                    Suivre mon dossier →
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="loan-message error">
            ❌ {error}
            {fieldErrors.length > 0 && (
              <small className="field-error-summary">
                Vérifiez : {fieldErrors.join(", ")}
              </small>
            )}
          </div>
        )}

        <div className="loan-overview">
          <div>
            <span className="overview-label">Votre estimation</span>
            <strong>
              {estimatedMonthly
                ? `${estimatedMonthly.toLocaleString("fr-FR")} EUR / mois`
                : "Complétez le montant et la durée"}
            </strong>
            <small>Estimation indicative, hors frais éventuels</small>
          </div>
          <div className="overview-chip">
            <span className="chip-icon">✓</span>
            Sans engagement
          </div>
        </div>

        <form
          className="loan-form"
          onSubmit={handleSubmit}
        >

          <div className="stepper" aria-label="Progression de la demande">
            {["Profil", "Situation", "Financement"].map((label, index) => {
              const stepNumber = index + 1;

              return (
                <div
                  className={`step-item ${stepNumber <= step ? "active" : ""}`}
                  key={label}
                >
                  <span>{stepNumber}</span>
                  <small>{label}</small>
                </div>
              );
            })}
          </div>

          {/* INFORMATIONS PERSONNELLES */}
          {step === 1 && <div className="form-section">
            <h2>Informations personnelles</h2>

            <div className="form-grid">

              <div className="form-group full">
                <label htmlFor="full_name">
                  Nom complet
                </label>

                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  placeholder="Ex : Jean Dupont"
                  value={form.full_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  Adresse e-mail
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="exemple@email.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">
                  Téléphone
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="Ex : 97000000"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group full">
                <label htmlFor="address">
                  Adresse
                </label>

                <input
                  id="address"
                  name="address"
                  type="text"
                  placeholder="Votre adresse"
                  value={form.address}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>
          </div>}

          {/* SITUATION PROFESSIONNELLE */}
          {step === 2 && <div className="form-section">
            <h2>Situation professionnelle</h2>

            <div className="form-grid">

              <div className="form-group">
                <label htmlFor="employment_status">
                  Situation professionnelle
                </label>

                <select
                  id="employment_status"
                  name="employment_status"
                  value={form.employment_status}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Sélectionnez
                  </option>

                  <option value="Salarié">
                    Salarié
                  </option>

                  <option value="Entrepreneur">
                    Entrepreneur
                  </option>

                  <option value="Commerçant">
                    Commerçant
                  </option>

                  <option value="Fonctionnaire">
                    Fonctionnaire
                  </option>

                  <option value="Indépendant">
                    Indépendant
                  </option>

                  <option value="Autre">
                    Autre
                  </option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="monthly_income">
                  Revenu mensuel (EUR)
                </label>

                <input
                  id="monthly_income"
                  name="monthly_income"
                  type="number"
                  min="0"
                  max="100000000"
                  placeholder="Ex : 2500"
                  value={form.monthly_income}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>
          </div>}

          {/* DETAILS DU PRET */}
          {step === 3 && <div className="form-section">
            <h2>Détails du prêt</h2>

            <div className="form-grid">

              <div className="form-group">
                <label htmlFor="amount">
                  Montant demandé (EUR)
                </label>

                <input
                  id="amount"
                  name="amount"
                  type="number"
                  min="100000"
                  max="3000000"
                  placeholder="Ex : 500000"
                  value={form.amount}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="duration">
                  Durée
                </label>

                <select
                  id="duration"
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Sélectionnez
                  </option>

                  <option value="3">
                    3 mois
                  </option>

                  <option value="6">
                    6 mois
                  </option>

                  <option value="12">
                    12 mois
                  </option>

                  <option value="18">
                    18 mois
                  </option>

                  <option value="24">
                    24 mois
                  </option>

                  <option value="36">
                    36 mois
                  </option>
                </select>
              </div>

              <div className="form-group full">
                <label htmlFor="purpose">
                  Motif du prêt
                </label>

                <textarea
                  id="purpose"
                  name="purpose"
                  rows="5"
                  minLength="10"
                  maxLength="1000"
                  placeholder="Expliquez brièvement le motif de votre demande..."
                  value={form.purpose}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>
          </div>}

          <div className="form-navigation">
            {step > 1 && (
              <button
                className="step-back"
                type="button"
                onClick={() => {
                  setError("");
                  setStep((currentStep) => currentStep - 1);
                }}
              >
                Retour
              </button>
            )}

            {step < 3 ? (
              <button
                className="loan-submit"
                type="button"
                onClick={continueToNextStep}
              >
                Continuer <span aria-hidden="true">→</span>
              </button>
            ) : (
              <button
                className="loan-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? "Envoi en cours..." : "Envoyer la demande"}
              </button>
            )}
          </div>

        </form>
      </div>
      <SiteFooter />
    </div>
  );
}

export default Loan;