import "./Login.css";

function Register() {
  return (
    <div className="login-page">
      <h2>Créer un compte</h2>

      <form>
        <input type="text" placeholder="Nom complet" required />
        <input type="email" placeholder="Adresse e-mail" required />
        <input type="tel" placeholder="Téléphone" required />
        <input type="password" placeholder="Mot de passe" required />
        <input type="password" placeholder="Confirmer le mot de passe" required />

        <button type="submit">S'inscrire</button>
      </form>
    </div>
  );
}

export default Register;