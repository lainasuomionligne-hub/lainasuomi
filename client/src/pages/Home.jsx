import { useState } from "react";
import { useNavigate } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle";
import "./Home.css";

const formatCurrency = (value) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Number(value));

function Home() {
  const navigate = useNavigate();
  usePageTitle("LainaSuomi | Financement digital");
  const [amount, setAmount] = useState(500000);
  const [duration, setDuration] = useState(12);
  const indicativeAnnualRate = 6.9;

  const monthlyRate = indicativeAnnualRate / 100 / 12;
  const monthlyPayment = Math.round(
    Number(amount) * monthlyRate /
      (1 - (1 + monthlyRate) ** -Number(duration))
  );
  const totalCost = monthlyPayment * Number(duration);
  const estimatedInterest = totalCost - Number(amount);

  return (
    <main className="home-page">
      <a className="skip-link" href="#simulator">Aller au simulateur</a>
      <nav className="home-nav" aria-label="Navigation principale">
        <a className="home-brand" href="/">
          <span className="home-brand-mark">L</span>
          <span>Laina<span>Suomi</span></span>
        </a>

        <div className="home-nav-links">
          <a href="#solutions">Nos solutions</a>
          <a href="#process">Comment ça marche</a>
          <a href="/suivi">Suivi dossier</a>
          <a href="/login">Espace équipe</a>
        </div>

        <button className="home-nav-cta" type="button" onClick={() => navigate("/demande")}>
          Commencer
        </button>
      </nav>

      <section className="home-hero">
        <div className="hero-copy">
          <span className="home-eyebrow">Financement pensé pour avancer</span>
          <h1>Le bon financement, au bon moment.</h1>
          <p>
            Simulez votre projet, envoyez votre demande en quelques minutes et
            gardez le contrôle grâce à un suivi simple et transparent.
          </p>
          <div className="hero-actions">
            <button className="primary-action" type="button" onClick={() => navigate("/demande")}>
              Faire une demande <span aria-hidden="true">→</span>
            </button>
            <a className="text-action" href="#process">Découvrir le parcours</a>
          </div>
          <div className="hero-proof">
            <span><strong>Conditions claires</strong> dès la simulation</span>
            <span className="proof-divider" />
            <span><strong>Suivi digital</strong> à chaque étape</span>
          </div>
        </div>

        <div className="simulator-card" id="simulator">
          <div className="simulator-topline">
            <span>SIMULATEUR</span>
            <span className="simulator-status"><b /> Estimation instantanée</span>
          </div>
          <h2>Quel projet souhaitez-vous financer ?</h2>
          <p className="simulator-intro">Renseignez vos paramètres pour obtenir une première estimation.</p>

          <div className="amount-field">
            <label htmlFor="simulation-amount">Montant souhaité</label>
            <div className="amount-input-wrap">
              <input id="simulation-amount" aria-label="Montant souhaité" type="number" min="100000" max="3000000" step="50000" value={amount} onChange={(event) => setAmount(event.target.value)} />
              <span>EUR</span>
            </div>
            <small>Entre 100 000 et 3 000 000 EUR</small>
          </div>

          <div className="duration-field">
            <div className="duration-heading"><span>Durée de remboursement</span><strong>{duration} mois</strong></div>
            <div className="duration-options" role="group" aria-label="Durée de remboursement">
              {[3, 6, 12, 18, 24, 36].map((option) => (
                <button className={Number(duration) === option ? "selected" : ""} key={option} type="button" onClick={() => setDuration(option)}>{option} mois</button>
              ))}
            </div>
          </div>

          <div className="simulation-result">
            <span>Mensualité estimée</span>
            <strong>{formatCurrency(monthlyPayment)}</strong>
            <small>Taux indicatif : {indicativeAnnualRate.toLocaleString("fr-FR")} % / an</small>
            <small>Intérêts estimés : {formatCurrency(estimatedInterest)}</small>
            <small>Coût total indicatif : {formatCurrency(totalCost)}</small>
          </div>
          <button
            className="simulator-action"
            type="button"
            onClick={() =>
              navigate(`/demande?montant=${amount}&duree=${duration}`)
            }
          >
            Continuer avec cette simulation <span aria-hidden="true">→</span>
          </button>
          <small className="simulator-note">Simulation illustrative, non contractuelle. Le taux et l'acceptation dépendent de l'étude du dossier.</small>
        </div>
      </section>

      <section className="trust-strip" aria-label="Engagements">
        <div><span className="trust-number">01</span><span><strong>Réponse claire</strong><small>Des conditions lisibles, sans surprise.</small></span></div>
        <div><span className="trust-number">02</span><span><strong>Parcours sécurisé</strong><small>Vos informations restent confidentielles.</small></span></div>
        <div><span className="trust-number">03</span><span><strong>Suivi en continu</strong><small>Chaque étape de votre dossier est visible.</small></span></div>
      </section>

      <section className="solutions-section" id="solutions">
        <div className="section-heading"><span className="home-eyebrow">Des solutions pour vos priorités</span><h2>Un financement qui s'adapte à votre projet.</h2></div>
        <div className="solution-grid">
          <article className="solution-card solution-featured"><span className="card-index">01</span><h3>Projet personnel</h3><p>Un coup de pouce pour vos besoins importants, avec une mensualité adaptée à votre rythme.</p><button type="button" onClick={() => navigate("/demande")}>En savoir plus <span aria-hidden="true">→</span></button></article>
          <article className="solution-card"><span className="card-index">02</span><h3>Activité professionnelle</h3><p>Donnez à votre activité les moyens de franchir sa prochaine étape.</p><button type="button" onClick={() => navigate("/demande")}>En savoir plus <span aria-hidden="true">→</span></button></article>
          <article className="solution-card"><span className="card-index">03</span><h3>Besoin ponctuel</h3><p>Une réponse simple quand un imprévu demande une solution rapide.</p><button type="button" onClick={() => navigate("/demande")}>En savoir plus <span aria-hidden="true">→</span></button></article>
        </div>
      </section>

      <section className="process-section" id="process">
        <div className="process-copy"><span className="home-eyebrow">Un parcours en trois temps</span><h2>Simple à commencer.<br />Clair à suivre.</h2><p>Nous avons conçu chaque étape pour que vous sachiez toujours où en est votre demande.</p></div>
        <div className="process-list"><div><span>01</span><p><strong>Simulez votre projet</strong><small>Obtenez une estimation en quelques secondes.</small></p></div><div><span>02</span><p><strong>Envoyez votre demande</strong><small>Renseignez vos informations en toute sécurité.</small></p></div><div><span>03</span><p><strong>Suivez votre dossier</strong><small>Recevez une réponse et restez informé.</small></p></div></div>
      </section>

      <footer className="home-footer">
        <a className="home-brand" href="/">
          <span className="home-brand-mark">L</span>
          <span>Laina<span>Suomi</span></span>
        </a>
        <span>Plateforme de pré-demande. Simulation non contractuelle.</span>
        <a href="/suivi">Suivre un dossier</a>
        <a href="/mentions-legales">Mentions légales</a>
        <a href="/confidentialite">Confidentialité</a>
        <a href="/login">Accès équipe</a>
      </footer>
    </main>
  );
}

export default Home;
