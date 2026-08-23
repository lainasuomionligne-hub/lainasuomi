import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import { API_URL } from "../config";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/admin/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Identifiants incorrects."
        );
      }

      // Enregistrer le token
      localStorage.setItem("token", data.token);

      // Redirection vers l'administration
      navigate("/admin");
    } catch (err) {
      console.error("Erreur connexion :", err);

      setError(
        err.message || "Erreur lors de la connexion."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <a className="login-brand" href="/">
        <span className="login-brand-mark">L</span>
        <span>Laina<span>Suomi</span></span>
      </a>

      <div className="login-shell">
        <div className="login-side-content">
          <span className="login-eyebrow">ESPACE SÉCURISÉ</span>
          <h2>Pilotez vos dossiers avec précision.</h2>
          <p>Retrouvez les demandes, suivez les décisions et gardez une vue claire sur votre portefeuille.</p>
          <div className="login-side-note"><span>✓</span> Accès réservé aux équipes autorisées</div>
        </div>

        <div className="login-container">

        <span className="login-form-kicker">CONNEXION ADMINISTRATEUR</span>
        <h1>Bon retour.</h1>

        <p className="login-description">
          Connectez-vous pour gérer les demandes de prêt.
        </p>

        {error && (
          <div className="login-error">
            ❌ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label htmlFor="email">
              Adresse e-mail professionnelle
            </label>

            <input
              id="email"
              type="email"
              placeholder="admin@lainasuomi.com"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <input
              id="password"
              type="password"
              placeholder="Votre mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Connexion..."
              : "Se connecter"}
          </button>

        </form>
        </div>
      </div>

      <p className="login-footer">LainaSuomi · Plateforme de financement digital</p>
    </div>
  );
}

export default Login;