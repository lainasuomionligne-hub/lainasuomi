import { Link } from "react-router-dom";
import SiteFooter from "../components/SiteFooter";
import usePageTitle from "../hooks/usePageTitle";
import "./Legal.css";

const pages = {
  mentions: {
    title: "Mentions légales | LainaSuomi",
    heading: "Mentions légales",
    sections: [
      {
        title: "Éditeur",
        body: "LainaSuomi est une interface digitale de pré-demande de financement. Elle ne constitue pas un établissement de crédit et ne propose pas de contrat de prêt en ligne.",
      },
      {
        title: "Objet du service",
        body: "Le site permet de simuler un projet, de transmettre un dossier et d'en suivre le statut. Toute simulation est indicative, hors frais éventuels, et n'engage pas une offre de crédit.",
      },
      {
        title: "Hébergement",
        body: "Le site et l'API peuvent être hébergés chez un prestataire cloud (par exemple Render). La base de données est hébergée séparément (MongoDB Atlas ou équivalent).",
      },
      {
        title: "Contact",
        body: "Pour toute question relative au service ou à un dossier, utilisez l'adresse e-mail communiquée lors de votre demande, ou l'espace de suivi.",
      },
    ],
  },
  confidentialite: {
    title: "Confidentialité | LainaSuomi",
    heading: "Politique de confidentialité",
    sections: [
      {
        title: "Données collectées",
        body: "Lors d'une demande, nous enregistrons l'identité, les coordonnées, l'adresse, la situation professionnelle, le revenu déclaré, le montant, la durée et le motif. L'espace équipe utilise un compte administrateur distinct.",
      },
      {
        title: "Finalités",
        body: "Ces informations servent uniquement à instruire le dossier, à vous recontacter, à afficher le suivi et à notifier un changement de statut. Elles ne sont pas revendues.",
      },
      {
        title: "Durée et accès",
        body: "Les dossiers restent accessibles à l'équipe habilitée le temps du traitement, puis selon les obligations de conservation applicables. Le suivi public exige le numéro de dossier et l'e-mail utilisé à l'envoi.",
      },
      {
        title: "Sécurité",
        body: "Les échanges passent par HTTPS en production. L'administration est protégée par authentification. Aucun mot de passe demandeur n'est créé : il n'existe pas de compte client public.",
      },
    ],
  },
};

function Legal({ page }) {
  const content = pages[page];
  usePageTitle(content.title);

  return (
    <main className="legal-page">
      <nav className="legal-nav" aria-label="Navigation principale">
        <Link className="home-brand" to="/">
          <span className="home-brand-mark">L</span>
          <span>Laina<span>Suomi</span></span>
        </Link>
        <Link to="/demande">Faire une demande</Link>
      </nav>
      <article className="legal-article">
        <h1>{content.heading}</h1>
        {content.sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </article>
      <SiteFooter />
    </main>
  );
}

export default Legal;
