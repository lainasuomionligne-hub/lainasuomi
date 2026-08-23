import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Admin.css";
import { API_URL } from "../config";

const statuses = ["Tous les statuts", "En attente", "En cours", "Approuvé", "Refusé"];

const formatAmount = (amount) =>
  `${Number(amount || 0).toLocaleString("fr-FR")} EUR`;

function Admin() {
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tous les statuts");
  const [selectedLoan, setSelectedLoan] = useState(null);

  // =========================
  // RÉCUPÉRER LE TOKEN
  // =========================

  const getToken = () => {
    return localStorage.getItem("token");
  };

  const fetchLoans = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const token = getToken();

      if (!token) {
        setError(
          "Vous devez être connecté en tant qu'administrateur."
        );
        return;
      }

      const response = await fetch(
        `${API_URL}/api/admin/loans`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }

        throw new Error(
          data.message ||
            "Impossible de récupérer les demandes."
        );
      }

      setLoans(Array.isArray(data.loans) ? data.loans : []);
    } catch (err) {
      console.error("Erreur chargement :", err);

      setError(
        err.message ||
          "Impossible de charger les demandes."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const updateStatus = async (id, status) => {
    try {
      setMessage("");
      setError("");

      const token = getToken();

      if (!token) {
        setError(
          "Votre session administrateur a expiré."
        );
        return;
      }

      const response = await fetch(
      `${API_URL}/api/admin/loans/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: status,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }

        throw new Error(
          data.message ||
            "Impossible de modifier le statut."
        );
      }

      setLoans((prevLoans) =>
        prevLoans.map((loan) =>
          loan._id === id
            ? {
                ...loan,
                status: status,
              }
            : loan
        )
      );
      setSelectedLoan((currentLoan) =>
        currentLoan?._id === id
          ? { ...currentLoan, status }
          : currentLoan
      );

      setMessage("Statut mis à jour avec succès.");

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (err) {
      console.error("Erreur statut :", err);

      setError(
        err.message ||
          "Impossible de modifier le statut."
      );
    }
  };

  const deleteLoan = async (id) => {
    const confirmation = window.confirm(
      "Êtes-vous sûr de vouloir supprimer cette demande ?"
    );

    if (!confirmation) {
      return;
    }

    try {
      setMessage("");
      setError("");

      const token = getToken();

      if (!token) {
        setError(
          "Votre session administrateur a expiré."
        );
        return;
      }

      const response = await fetch(
        `${API_URL}/api/admin/loans/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }

        throw new Error(
          data.message ||
            "Impossible de supprimer la demande."
        );
      }

      // Retirer la demande du tableau
      setLoans((prevLoans) =>
        prevLoans.filter((loan) => loan._id !== id)
      );
      setSelectedLoan(null);

      setMessage("Demande supprimée avec succès.");

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (err) {
      console.error("Erreur suppression :", err);

      setError(
        err.message ||
          "Impossible de supprimer la demande."
      );
    }
  };

  useEffect(() => {
    if (!getToken()) {
      navigate("/login", { replace: true });
      return;
    }

    fetchLoans();
  }, [fetchLoans, navigate]);

  // =========================
  // CHARGEMENT INITIAL
  // =========================

      const filteredLoans = loans.filter((loan) => {
        const searchableText = [
          loan.full_name,
          loan.email,
          loan.phone,
          loan._id,
        ].join(" ").toLowerCase();

        return (
          searchableText.includes(query.toLowerCase()) &&
          (statusFilter === "Tous les statuts" || loan.status === statusFilter)
        );
      });

      const pendingCount = loans.filter((loan) => loan.status === "En attente").length;
      const inReviewCount = loans.filter((loan) => loan.status === "En cours").length;
      const approvedCount = loans.filter((loan) => loan.status === "Approuvé").length;
      const totalVolume = loans.reduce(
        (total, loan) => total + Number(loan.amount || 0),
        0
      );

      const chartData = Array.from({ length: 7 }, (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - index));
        const dateKey = date.toISOString().slice(0, 10);
        const count = loans.filter((loan) =>
          String(loan.createdAt || "").slice(0, 10) === dateKey
        ).length;

        return {
          label: date.toLocaleDateString("fr-FR", { weekday: "short" }).slice(0, 3),
          count,
        };
      });
      const chartMax = Math.max(...chartData.map((item) => item.count), 1);

  return (
    <div className="admin-page">
          <aside className="admin-sidebar">
            <a className="admin-brand" href="/"><span>L</span><b>LainaSuomi</b></a>
            <div className="sidebar-section-label">GESTION</div>
            <nav className="admin-nav">
              <a className="active" href="/admin"><span>▦</span> Vue d'ensemble</a>
              <a href="#demandes"><span>▤</span> Demandes <b>{pendingCount}</b></a>
              <a href="/suivi"><span>⌁</span> Suivi public</a>
            </nav>
            <div className="sidebar-bottom">
              <a href="/"><span>↗</span> Voir le site</a>
              <button type="button" onClick={() => { localStorage.removeItem("token"); window.location.href = "/login"; }}><span>↪</span> Déconnexion</button>
            </div>
          </aside>

          <main className="admin-main">
            <header className="dashboard-header">
              <div><span className="dashboard-kicker">CENTRE DE PILOTAGE</span><h1>Vue d'ensemble</h1><p>Suivez l'activité de votre portefeuille de financement.</p></div>
              <div className="header-actions"><span className="admin-avatar">AD</span><div><strong>Administrateur</strong><small>Compte actif</small></div><button className="refresh-button" type="button" onClick={fetchLoans} disabled={loading}>{loading ? "..." : "↻"}</button></div>
            </header>

            {message && <div className="dashboard-alert success-message">{message}</div>}
            {error && <div className="dashboard-alert error-message">{error}</div>}

            <section className="kpi-grid" aria-label="Indicateurs clés">
              <article className="kpi-card"><span className="kpi-icon teal">▦</span><div><small>Dossiers au total</small><strong>{loans.length}</strong><em>Portefeuille actuel</em></div></article>
              <article className="kpi-card"><span className="kpi-icon amber">◷</span><div><small>À examiner</small><strong>{pendingCount}</strong><em>{inReviewCount} en analyse</em></div></article>
              <article className="kpi-card"><span className="kpi-icon green">✓</span><div><small>Dossiers approuvés</small><strong>{approvedCount}</strong><em>Décisions favorables</em></div></article>
              <article className="kpi-card"><span className="kpi-icon navy">€</span><div><small>Volume demandé</small><strong>{totalVolume.toLocaleString("fr-FR")} €</strong><em>Montant cumulé</em></div></article>
            </section>

            <section className="dashboard-grid">
              <article className="panel activity-panel"><div className="panel-heading"><div><span className="panel-eyebrow">ACTIVITÉ</span><h2>Demandes reçues</h2></div><span className="period-label">7 derniers jours</span></div><div className="bar-chart">{chartData.map((item) => <div className="bar-column" key={item.label}><span>{item.count}</span><div className="bar-track"><i style={{ height: `${Math.max((item.count / chartMax) * 100, item.count ? 8 : 3)}%` }} /></div><small>{item.label}</small></div>)}</div></article>
              <article className="panel status-panel"><div className="panel-heading"><div><span className="panel-eyebrow">RÉPARTITION</span><h2>Statuts des dossiers</h2></div></div><div className="status-donut" style={{ "--approved": `${loans.length ? (approvedCount / loans.length) * 100 : 0}%` }}><div><strong>{loans.length}</strong><small>dossiers</small></div></div><div className="legend"><span><i className="legend-green" /> Approuvés <b>{approvedCount}</b></span><span><i className="legend-amber" /> En attente <b>{pendingCount}</b></span><span><i className="legend-blue" /> En analyse <b>{inReviewCount}</b></span></div></article>
            </section>

            <section className="requests-panel panel" id="demandes">
              <div className="requests-heading"><div><span className="panel-eyebrow">PORTEFEUILLE</span><h2>Demandes récentes</h2><p>{filteredLoans.length} dossier{filteredLoans.length > 1 ? "s" : ""} affiché{filteredLoans.length > 1 ? "s" : ""}</p></div><button className="export-button" type="button" onClick={() => window.print()}>⇩ Exporter</button></div>
              <div className="table-tools"><label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un nom, e-mail ou référence" /></label><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select><button className="filter-button" type="button" onClick={() => { setQuery(""); setStatusFilter("Tous les statuts"); }}>Réinitialiser</button></div>
              {loading ? <div className="table-state">Chargement des demandes...</div> : filteredLoans.length === 0 ? <div className="table-state">Aucun dossier ne correspond à vos critères.</div> : <div className="requests-table-wrap"><table className="requests-table"><thead><tr><th>DEMANDEUR</th><th>RÉFÉRENCE</th><th>MONTANT</th><th>DATE</th><th>STATUT</th><th>ACTION</th></tr></thead><tbody>{filteredLoans.map((loan) => <tr key={loan._id}><td><div className="borrower"><span>{String(loan.full_name || "--").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span><div><strong>{loan.full_name || "Sans nom"}</strong><small>{loan.email || "-"}</small></div></div></td><td><code>#{String(loan._id).slice(-8)}</code></td><td><strong>{formatAmount(loan.amount)}</strong><small className="muted-cell">{loan.duration || "-"} mois</small></td><td><span className="date-cell">{loan.createdAt ? new Date(loan.createdAt).toLocaleDateString("fr-FR") : "-"}</span></td><td><span className={`status-pill ${loan.status === "Approuvé" ? "approved" : loan.status === "Refusé" ? "rejected" : loan.status === "En cours" ? "review" : "pending"}`}>{loan.status || "En attente"}</span></td><td><div className="row-actions"><button type="button" title="Voir le dossier" onClick={() => setSelectedLoan(loan)}>Voir</button><button type="button" className="icon-action danger" title="Supprimer" onClick={() => deleteLoan(loan._id)}>×</button></div></td></tr>)}</tbody></table></div>}
            </section>
          </main>

          {selectedLoan && <div className="detail-overlay" role="presentation" onClick={() => setSelectedLoan(null)}><aside className="detail-drawer" role="dialog" aria-modal="true" aria-label="Détail du dossier" onClick={(event) => event.stopPropagation()}><button className="drawer-close" type="button" onClick={() => setSelectedLoan(null)}>×</button><span className="panel-eyebrow">DOSSIER #{String(selectedLoan._id).slice(-8)}</span><h2>{selectedLoan.full_name}</h2><span className={`status-pill ${selectedLoan.status === "Approuvé" ? "approved" : selectedLoan.status === "Refusé" ? "rejected" : selectedLoan.status === "En cours" ? "review" : "pending"}`}>{selectedLoan.status}</span><div className="detail-list"><div><span>E-mail</span><strong>{selectedLoan.email}</strong></div><div><span>Téléphone</span><strong>{selectedLoan.phone}</strong></div><div><span>Adresse</span><strong>{selectedLoan.address}</strong></div><div><span>Motif</span><strong>{selectedLoan.purpose}</strong></div><div><span>Revenu mensuel</span><strong>{formatAmount(selectedLoan.monthly_income)}</strong></div></div><label className="drawer-status">Modifier le statut<select value={selectedLoan.status} onChange={(event) => updateStatus(selectedLoan._id, event.target.value)}><option>En attente</option><option>En cours</option><option>Approuvé</option><option>Refusé</option></select></label><button className="drawer-delete" type="button" onClick={() => deleteLoan(selectedLoan._id)}>Supprimer ce dossier</button></aside></div>}
    </div>
  );
}

export default Admin;