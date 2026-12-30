import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  LogOut,
  Plus,
  Save,
  Trash2,
  Edit3,
  Link as LinkIcon,
} from 'lucide-react';
import type { AdminUser, SiteSettings, Workshop } from '../types';

interface AdminPageProps {
  onGoHome: () => void;
  onSiteUpdated: () => void;
}

const TOKEN_KEY = 'safar_admin_token';

const emptyWorkshopForm = {
  title: '',
  category: 'Théâtre & Coaching',
  description: '',
  schedule: '',
  location: 'Le Plessis-Robinson',
  price_label: '',
  registration_url: '',
  is_active: true,
  sort_order: 10,
};

export const AdminPage: React.FC<AdminPageProps> = ({ onGoHome, onSiteUpdated }) => {
  const [token, setToken] = useState<string>(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const [email, setEmail] = useState('oussama@oussamma.tn');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [savingSettings, setSavingSettings] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const [editingId, setEditingId] = useState<number | null>(null);
  const [workshopForm, setWorkshopForm] = useState(emptyWorkshopForm);
  const [savingWorkshop, setSavingWorkshop] = useState(false);

  const authHeaders = (t = token) => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${t}`,
  });

  const loadAdminData = async (t = token) => {
    const res = await fetch('/api/admin/site', { headers: authHeaders(t) });
    if (res.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      setToken('');
      setUser(null);
      return;
    }
    const data = await res.json();
    setSettings(data.settings);
    setWorkshops(data.workshops);
  };

  useEffect(() => {
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    (async () => {
      try {
        const res = await fetch('/api/auth/me', { headers: authHeaders(token) });
        if (!res.ok) throw new Error('unauthorized');
        const me = await res.json();
        setUser(me.user);
        await loadAdminData(token);
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        setToken('');
        setUser(null);
      } finally {
        setCheckingAuth(false);
      }
    })();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Connexion refusée.');
        return;
      }
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);
      await loadAdminData(data.token);
    } catch {
      setLoginError('Erreur réseau lors de la connexion.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setUser(null);
    setSettings(null);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setFeedback(null);
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ settings }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Erreur de sauvegarde.' });
        return;
      }
      setSettings(data.settings);
      setFeedback({
        type: 'success',
        text: 'Configuration enregistrée et publiée sur le site.',
      });
      onSiteUpdated();
    } catch {
      setFeedback({ type: 'error', text: 'Erreur réseau lors de la sauvegarde.' });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveWorkshop = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSavingWorkshop(true);
    try {
      const url = editingId ? `/api/admin/workshops/${editingId}` : '/api/admin/workshops';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(workshopForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Erreur lors de la sauvegarde.' });
        return;
      }
      setEditingId(null);
      setWorkshopForm(emptyWorkshopForm);
      await loadAdminData();
      onSiteUpdated();
      setFeedback({
        type: 'success',
        text: editingId ? 'Atelier mis à jour.' : 'Nouvel atelier ajouté.',
      });
    } catch {
      setFeedback({ type: 'error', text: 'Erreur réseau.' });
    } finally {
      setSavingWorkshop(false);
    }
  };

  const handleDeleteWorkshop = async (id: number) => {
    if (!confirm('Supprimer cet atelier ?')) return;
    const res = await fetch(`/api/admin/workshops/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      await loadAdminData();
      onSiteUpdated();
      setFeedback({ type: 'success', text: 'Atelier supprimé.' });
    }
  };

  if (checkingAuth) {
    return (
      <div className="admin-shell">
        <div className="container">
          <p>Vérification de la session…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="admin-shell">
        <div className="container">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onGoHome}>
            <ArrowLeft size={15} /> Retour au site
          </button>

          <div className="login-box">
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', margin: '0 0 8px' }}>
              Back-office Safar Community
            </h1>
            <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem', margin: '0 0 24px' }}>
              Connectez-vous avec votre compte administrateur <code>oussamma.tn</code> pour gérer
              le lien d’inscription et les ateliers.
            </p>

            {loginError && <div className="alert alert-error">{loginError}</div>}

            <form onSubmit={handleLogin} className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
              <div className="form-field">
                <label htmlFor="admin-email">Email</label>
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="admin-password">Mot de passe</label>
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button
                id="admin-login-submit"
                type="submit"
                className="btn btn-primary"
                disabled={loggingIn}
                style={{ width: '100%', marginTop: 6 }}
              >
                {loggingIn ? 'Connexion…' : 'Se connecter'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <div className="container">
        <div className="admin-topbar">
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.1rem', margin: 0 }}>
              Back-office · Safar Community
            </h1>
            <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>
              Connecté en tant que <strong>{user.email}</strong>
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onGoHome}>
              <ArrowLeft size={15} /> Voir le site public
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              <LogOut size={15} /> Déconnexion
            </button>
          </div>
        </div>

        {feedback && (
          <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
            {feedback.text}
          </div>
        )}

        {settings && (
          <form onSubmit={handleSaveSettings}>
            {/* Registration Link Config */}
            <div className="admin-card">
              <h2>
                <LinkIcon size={20} style={{ verticalAlign: '-3px', marginRight: 8 }} />
                Lien d’inscription principal
              </h2>
              <p className="admin-card-sub">
                Configurez ici le lien vers lequel pointent les boutons d’inscription du site
                (HelloAsso, formulaire Google Forms, Billetweb, etc.).
              </p>

              <div className="form-grid">
                <div className="form-field full">
                  <label htmlFor="reg-url">URL du lien d’inscription</label>
                  <input
                    id="reg-url"
                    type="url"
                    placeholder="https://www.helloasso.com/associations/safar-community/..."
                    value={settings.registration_url}
                    onChange={(e) =>
                      setSettings({ ...settings, registration_url: e.target.value })
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="reg-label">Texte du bouton d’inscription</label>
                  <input
                    id="reg-label"
                    type="text"
                    placeholder="S'inscrire sur HelloAsso"
                    value={settings.registration_label}
                    onChange={(e) =>
                      setSettings({ ...settings, registration_label: e.target.value })
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="reg-closed-msg">Message si inscriptions fermées</label>
                  <input
                    id="reg-closed-msg"
                    type="text"
                    value={settings.registration_closed_message}
                    onChange={(e) =>
                      setSettings({ ...settings, registration_closed_message: e.target.value })
                    }
                  />
                </div>

                <div className="form-field">
                  <label className="toggle-row">
                    <input
                      id="reg-enabled"
                      type="checkbox"
                      checked={settings.registration_enabled === 'true'}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          registration_enabled: e.target.checked ? 'true' : 'false',
                        })
                      }
                    />
                    Inscriptions ouvertes sur le site
                  </label>
                </div>

                <div className="form-field">
                  <label className="toggle-row">
                    <input
                      id="reg-new-tab"
                      type="checkbox"
                      checked={settings.registration_open_new_tab === 'true'}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          registration_open_new_tab: e.target.checked ? 'true' : 'false',
                        })
                      }
                    />
                    Ouvrir le lien dans un nouvel onglet
                  </label>
                </div>
              </div>

              <div className="preview-box">
                <div>
                  <strong style={{ fontSize: '0.88rem', display: 'block' }}>
                    Aperçu en direct sur le site :
                  </strong>
                  <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                    {settings.registration_enabled === 'true'
                      ? `Redirige vers ${settings.registration_url || '(aucune URL)'}`
                      : settings.registration_closed_message}
                  </span>
                </div>
                {settings.registration_enabled === 'true' && settings.registration_url ? (
                  <a
                    href={settings.registration_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    {settings.registration_label || "S'inscrire"} <ArrowUpRight size={14} />
                  </a>
                ) : (
                  <span className="btn btn-disabled btn-sm">Inscriptions fermées</span>
                )}
              </div>
            </div>

            {/* General Site Settings */}
            <div className="admin-card">
              <h2>Paramètres de l’association &amp; Bannière</h2>
              <p className="admin-card-sub">
                Informations affichées dans le bandeau d’annonce, les infos pratiques et le pied de
                page.
              </p>

              <div className="form-grid">
                <div className="form-field full">
                  <label htmlFor="announcement-banner">
                    Bannière d’annonce (laisser vide pour masquer)
                  </label>
                  <input
                    id="announcement-banner"
                    type="text"
                    placeholder="Ex: Prochain atelier de coaching théâtral le 15 janvier !"
                    value={settings.announcement_banner}
                    onChange={(e) =>
                      setSettings({ ...settings, announcement_banner: e.target.value })
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="helloasso-url">Page HelloAsso de l’association</label>
                  <input
                    id="helloasso-url"
                    type="url"
                    value={settings.helloasso_url}
                    onChange={(e) => setSettings({ ...settings, helloasso_url: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-email">Email de contact</label>
                  <input
                    id="contact-email"
                    type="email"
                    value={settings.contact_email}
                    onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-address">Adresse</label>
                  <input
                    id="contact-address"
                    type="text"
                    value={settings.contact_address}
                    onChange={(e) => setSettings({ ...settings, contact_address: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="instagram-url">Lien Instagram (optionnel)</label>
                  <input
                    id="instagram-url"
                    type="url"
                    placeholder="https://instagram.com/..."
                    value={settings.instagram_url}
                    onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  id="save-settings-btn"
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingSettings}
                >
                  <Save size={16} />
                  {savingSettings ? 'Enregistrement…' : 'Enregistrer la configuration'}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Workshops management */}
        <div className="admin-card">
          <h2>Ateliers &amp; Événements</h2>
          <p className="admin-card-sub">
            Chaque atelier peut utiliser le lien d’inscription principal ou un lien HelloAsso
            spécifique.
          </p>

          <div className="workshop-admin-list" style={{ marginBottom: 28 }}>
            {workshops.map((w) => (
              <div className="workshop-admin-item" key={w.id}>
                <div style={{ flex: '1 1 320px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <strong>{w.title}</strong>
                    <span className={`status-pill ${w.is_active ? 'active' : 'inactive'}`}>
                      {w.is_active ? 'Visible' : 'Masqué'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                    {w.category} · {w.location || 'Lieu non précisé'} ·{' '}
                    {w.registration_url ? `Lien spécifique : ${w.registration_url}` : 'Utilise le lien principal'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setEditingId(w.id);
                      setWorkshopForm({
                        title: w.title,
                        category: w.category,
                        description: w.description,
                        schedule: w.schedule,
                        location: w.location,
                        price_label: w.price_label,
                        registration_url: w.registration_url,
                        is_active: w.is_active,
                        sort_order: w.sort_order,
                      });
                    }}
                  >
                    <Edit3 size={14} /> Modifier
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleDeleteWorkshop(w.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', marginBottom: 14 }}>
            {editingId ? 'Modifier l’atelier' : 'Ajouter un atelier ou événement'}
          </h3>

          <form onSubmit={handleSaveWorkshop} className="form-grid">
            <div className="form-field">
              <label htmlFor="w-title">Titre</label>
              <input
                id="w-title"
                type="text"
                required
                value={workshopForm.title}
                onChange={(e) => setWorkshopForm({ ...workshopForm, title: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="w-cat">Catégorie</label>
              <input
                id="w-cat"
                type="text"
                value={workshopForm.category}
                onChange={(e) => setWorkshopForm({ ...workshopForm, category: e.target.value })}
              />
            </div>

            <div className="form-field full">
              <label htmlFor="w-desc">Description</label>
              <textarea
                id="w-desc"
                rows={3}
                value={workshopForm.description}
                onChange={(e) =>
                  setWorkshopForm({ ...workshopForm, description: e.target.value })
                }
              />
            </div>

            <div className="form-field">
              <label htmlFor="w-schedule">Horaires / Fréquence</label>
              <input
                id="w-schedule"
                type="text"
                placeholder="Ex: Jeudis soir"
                value={workshopForm.schedule}
                onChange={(e) => setWorkshopForm({ ...workshopForm, schedule: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="w-location">Lieu</label>
              <input
                id="w-location"
                type="text"
                value={workshopForm.location}
                onChange={(e) => setWorkshopForm({ ...workshopForm, location: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="w-price">Tarif affiché</label>
              <input
                id="w-price"
                type="text"
                placeholder="Ex: 27 € / séance"
                value={workshopForm.price_label}
                onChange={(e) =>
                  setWorkshopForm({ ...workshopForm, price_label: e.target.value })
                }
              />
            </div>

            <div className="form-field">
              <label htmlFor="w-reg-url">Lien d’inscription spécifique (optionnel)</label>
              <input
                id="w-reg-url"
                type="url"
                placeholder="Laisser vide pour utiliser le lien principal"
                value={workshopForm.registration_url}
                onChange={(e) =>
                  setWorkshopForm({ ...workshopForm, registration_url: e.target.value })
                }
              />
            </div>

            <div className="form-field">
              <label className="toggle-row">
                <input
                  type="checkbox"
                  checked={workshopForm.is_active}
                  onChange={(e) =>
                    setWorkshopForm({ ...workshopForm, is_active: e.target.checked })
                  }
                />
                Visible sur le site public
              </label>
            </div>

            <div
              className="form-field full"
              style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}
            >
              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingId(null);
                    setWorkshopForm(emptyWorkshopForm);
                  }}
                >
                  Annuler
                </button>
              )}
              <button type="submit" className="btn btn-sage" disabled={savingWorkshop}>
                {editingId ? <Check size={16} /> : <Plus size={16} />}
                {savingWorkshop
                  ? 'Enregistrement…'
                  : editingId
                    ? 'Mettre à jour'
                    : 'Ajouter l’atelier'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
