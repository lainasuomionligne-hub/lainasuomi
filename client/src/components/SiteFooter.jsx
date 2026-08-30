import "../pages/Legal.css";

function SiteFooter() {
  return (
    <footer className="site-footer">
      <a className="home-brand" href="/">
        <span className="home-brand-mark">L</span>
        <span>Laina<span>Suomi</span></span>
      </a>
      <span>Plateforme de pré-demande. Simulation non contractuelle.</span>
      <nav aria-label="Informations légales">
        <a href="/suivi">Suivre un dossier</a>
        <a href="/mentions-legales">Mentions légales</a>
        <a href="/confidentialite">Confidentialité</a>
        <a href="/login">Accès équipe</a>
      </nav>
    </footer>
  );
}

export default SiteFooter;
