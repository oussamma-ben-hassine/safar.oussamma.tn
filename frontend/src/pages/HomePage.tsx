import React from 'react';
import {
  ArrowUpRight,
  Calendar,
  MapPin,
  Sparkles,
  Theater,
  Users,
  HeartHandshake,
  Mail,
  Lock,
} from 'lucide-react';
import type { PublicSiteData } from '../types';

interface HomePageProps {
  data: PublicSiteData;
  onGoAdmin: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ data, onGoAdmin }) => {
  const { settings, workshops, association } = data;
  const regEnabled = settings.registration_enabled === 'true' && Boolean(settings.registration_url);
  const newTab = settings.registration_open_new_tab === 'true';

  const linkProps = (url: string) =>
    newTab
      ? { href: url, target: '_blank', rel: 'noopener noreferrer' }
      : { href: url };

  return (
    <div>
      {settings.announcement_banner && (
        <div className="announcement-bar" id="announcement-banner">
          {settings.announcement_banner}
        </div>
      )}

      <header className="site-header">
        <div className="container header-inner">
          <a href="#top" className="brand-mark" id="brand-logo">
            <span className="brand-emblem">S</span>
            <span className="brand-text">
              <span className="brand-name">Safar Community</span>
              <span className="brand-sub">Le Plessis-Robinson · Arts &amp; Culture</span>
            </span>
          </a>

          <nav className="nav-links" aria-label="Navigation principale">
            <a href="#association" className="nav-link">
              L’association
            </a>
            <a href="#ateliers" className="nav-link">
              Ateliers &amp; Actions
            </a>
            <a href="#inscriptions" className="nav-link">
              Inscriptions
            </a>
            <a href="#infos" className="nav-link">
              Infos pratiques
            </a>
          </nav>

          <div className="header-actions">
            {regEnabled ? (
              <a
                id="header-register-btn"
                className="btn btn-primary btn-sm"
                {...linkProps(settings.registration_url)}
              >
                {settings.registration_label || "S'inscrire"}
                <ArrowUpRight size={15} />
              </a>
            ) : (
              <a href="#inscriptions" id="header-register-closed" className="btn btn-secondary btn-sm">
                Inscriptions
              </a>
            )}
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <span className="hero-kicker">
                Le Plessis-Robinson · Hauts-de-Seine (92)
              </span>
              <h1 className="hero-title">
                Arts vivants, culture &amp; <em>bien-être</em> partagé
              </h1>
              <p className="hero-lead">
                Née en octobre 2025, <strong>Safar Community</strong> réunit passionnés, curieux et
                habitants autour du théâtre amateur, du coaching théâtral, de l’expression créative
                et des échanges interculturels.
              </p>

              <div className="hero-cta-row">
                {regEnabled ? (
                  <a
                    id="hero-register-btn"
                    className="btn btn-primary"
                    {...linkProps(settings.registration_url)}
                  >
                    {settings.registration_label || "S'inscrire sur HelloAsso"}
                    <ArrowUpRight size={17} />
                  </a>
                ) : (
                  <span className="btn btn-disabled" id="hero-register-disabled">
                    Inscriptions temporairement fermées
                  </span>
                )}

                <a href="#ateliers" id="hero-discover-btn" className="btn btn-secondary">
                  Découvrir nos ateliers
                </a>
              </div>

              <div className="hero-meta">
                <span className="hero-meta-item">
                  <Theater size={15} /> Association loi 1901
                </span>
                <span className="hero-meta-item">
                  <Sparkles size={15} /> RNA {association.rna}
                </span>
                <span className="hero-meta-item">
                  <MapPin size={15} /> {association.city}
                </span>
              </div>
            </div>

            <div className="hero-media">
              <div className="hero-image-frame">
                <img
                  src="/images/hero-theater.jpg"
                  alt="Atelier de coaching théâtral et arts vivants Safar Community"
                />
              </div>
              <div className="hero-caption">
                <span>Coaching théâtral &amp; pratique scénique</span>
                <span>Créée en {association.founded}</span>
              </div>
            </div>
          </div>
        </section>

        {/* L'association */}
        <section id="association" className="section section-sand">
          <div className="container about-grid">
            <div className="about-image-frame">
              <img
                src="/images/creative-exchange.jpg"
                alt="Échanges interculturels et expression créative au sein de Safar Community"
              />
            </div>

            <div>
              <span className="section-label">Notre démarche</span>
              <h2 className="section-title">
                Un espace bienveillant pour oser, créer et se rencontrer
              </h2>
              <p className="section-desc">
                « Safar » signifie voyage. Notre association invite chacun à explorer sa voix, son
                corps et sa créativité tout en tissant des ponts entre les cultures.
              </p>

              <div className="pillars-list">
                <div className="pillar-item">
                  <h3>Théâtre amateur &amp; coaching théâtral</h3>
                  <p>
                    Apprivoiser la scène, développer l’aisance à l’oral, travailler l’écoute et
                    explorer de nouveaux registres dans un cadre stimulant et sans jugement.
                  </p>
                </div>
                <div className="pillar-item">
                  <h3>Expression créative &amp; bien-être</h3>
                  <p>
                    Des ateliers corporels et artistiques pour libérer les tensions, cultiver la
                    confiance en soi et retrouver le plaisir du mouvement collectif.
                  </p>
                </div>
                <div className="pillar-item">
                  <h3>Échanges interculturels</h3>
                  <p>
                    Des temps conviviaux, soirées et rencontres ouvertes à tous pour célébrer la
                    diversité culturelle au Plessis-Robinson et en Île-de-France.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Ateliers & Actions */}
        <section id="ateliers" className="section">
          <div className="container">
            <div className="section-header">
              <span className="section-label">Programme &amp; actions</span>
              <h2 className="section-title">Nos ateliers et rendez-vous</h2>
              <p className="section-desc">
                Que vous souhaitiez monter sur scène, prendre la parole avec plus d’assurance ou
                partager un moment culturel, rejoignez nos prochaines sessions.
              </p>
            </div>

            <div className="workshops-grid">
              {workshops.map((workshop) => {
                const targetUrl = workshop.registration_url || settings.registration_url;
                const canRegister =
                  settings.registration_enabled === 'true' && Boolean(targetUrl);

                return (
                  <article className="workshop-card" key={workshop.id}>
                    <div>
                      <span className="workshop-cat">{workshop.category}</span>
                      <h3 className="workshop-title">{workshop.title}</h3>
                      <p className="workshop-desc">{workshop.description}</p>
                    </div>

                    <div>
                      <div className="workshop-meta">
                        {workshop.schedule && (
                          <span>
                            <Calendar size={14} /> {workshop.schedule}
                          </span>
                        )}
                        {workshop.location && (
                          <span>
                            <MapPin size={14} /> {workshop.location}
                          </span>
                        )}
                      </div>

                      <div className="workshop-footer" style={{ marginTop: 16 }}>
                        <span className="workshop-price">
                          {workshop.price_label || 'Sur inscription'}
                        </span>
                        {canRegister ? (
                          <a
                            id={`workshop-register-${workshop.id}`}
                            className="btn btn-secondary btn-sm"
                            {...linkProps(targetUrl)}
                          >
                            S’inscrire
                            <ArrowUpRight size={14} />
                          </a>
                        ) : (
                          <span className="workshop-price" style={{ color: 'var(--ink-muted)' }}>
                            Bientôt disponible
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Callout Inscriptions */}
        <section id="inscriptions" className="section" style={{ paddingTop: 16 }}>
          <div className="container">
            <div className="registration-band">
              <div>
                <h2>Prêt(e) à rejoindre l’aventure ?</h2>
                <p>
                  {regEnabled
                    ? 'Les inscriptions et adhésions s’effectuent en ligne en quelques clics. Retrouvez nos ateliers de coaching théâtral, séances bien-être et événements sur notre espace dédié.'
                    : settings.registration_closed_message ||
                      'Les inscriptions pour la prochaine session ouvriront très bientôt.'}
                </p>
              </div>

              {regEnabled ? (
                <a
                  id="band-register-btn"
                  className="btn btn-primary"
                  {...linkProps(settings.registration_url)}
                >
                  {settings.registration_label || "S'inscrire sur HelloAsso"}
                  <ArrowUpRight size={17} />
                </a>
              ) : (
                <span className="btn btn-disabled">Inscriptions en pause</span>
              )}
            </div>
          </div>
        </section>

        {/* Infos pratiques */}
        <section id="infos" className="section section-sand">
          <div className="container">
            <div className="section-header">
              <span className="section-label">Informations pratiques</span>
              <h2 className="section-title">Nous retrouver &amp; nous contacter</h2>
            </div>

            <div className="info-grid">
              <div className="info-card">
                <h3>
                  <MapPin size={18} style={{ verticalAlign: '-3px', marginRight: 6 }} />
                  Siège associatif
                </h3>
                <p>{settings.contact_address}</p>
                <p style={{ marginTop: 8, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                  Hauts-de-Seine (92) · Île-de-France
                </p>
              </div>

              <div className="info-card">
                <h3>
                  <HeartHandshake size={18} style={{ verticalAlign: '-3px', marginRight: 6 }} />
                  HelloAsso &amp; Adhésions
                </h3>
                <p>
                  Retrouvez nos billetteries et campagnes officielles sur{' '}
                  <a
                    href={settings.helloasso_url || 'https://www.helloasso.com/associations/safar-community'}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    HelloAsso Safar Community
                  </a>
                  .
                </p>
              </div>

              <div className="info-card">
                <h3>
                  <Users size={18} style={{ verticalAlign: '-3px', marginRight: 6 }} />
                  Contact &amp; Vie associative
                </h3>
                <p>
                  <Mail size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                  <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a>
                </p>
                <p style={{ marginTop: 8, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                  RNA : {association.rna} · Créée en {association.founded}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            © {new Date().getFullYear()} Safar Community — Le Plessis-Robinson · RNA{' '}
            {association.rna}
          </div>
          <div className="footer-links">
            <a
              href={settings.helloasso_url || 'https://www.helloasso.com/associations/safar-community'}
              target="_blank"
              rel="noopener noreferrer"
            >
              HelloAsso
            </a>
            {settings.instagram_url && (
              <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            )}
            <a
              href="/admin"
              id="footer-admin-link"
              onClick={(e) => {
                e.preventDefault();
                onGoAdmin();
              }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <Lock size={13} /> Back-office
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
