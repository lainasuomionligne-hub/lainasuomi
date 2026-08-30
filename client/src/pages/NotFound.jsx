import { Link } from "react-router-dom";
import SiteFooter from "../components/SiteFooter";
import usePageTitle from "../hooks/usePageTitle";
import "./Legal.css";

function NotFound() {
  usePageTitle("Page introuvable | LainaSuomi");

  return (
    <main className="not-found-page">
      <p>Erreur 404</p>
      <h1>Cette page n'existe pas.</h1>
      <p>Le lien est peut-être ancien, ou l'adresse a été saisie incorrectement.</p>
      <Link to="/">Retour à l'accueil</Link>
      <SiteFooter />
    </main>
  );
}

export default NotFound;
