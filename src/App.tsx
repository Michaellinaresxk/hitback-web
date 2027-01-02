import { Navigate, BrowserRouter, Routes, Route, NavLink, Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import GameDisplay from './pages/GameDisplay';
import RulesPage from './pages/RulesPage';
import JoinPage from './pages/JoinPage';
import PlayerPage from './pages/PlayerPage';
import Stage from './components/Stage';
import Vinyl from './components/Vinyl';
import { useI18n } from './i18n/useI18n';
import { LANGS } from './i18n';

function Layout({ children }: { children: ReactNode }) {
  const { lang, setLang, t } = useI18n();
  return (
    <>
      <div className="hb-scene"><Vinyl /></div>
      <div className="hb-shell">
        <header className="hb-header hb-glass">
          <Link to="/" className="hb-logo">HITBACK</Link>
          <nav className="hb-nav" aria-label={t('nav.main')}>
            <NavLink to="/" end>{t('nav.home')}</NavLink>
            <NavLink to="/tv">{t('nav.tv')}</NavLink>
            <NavLink to="/join">{t('nav.join')}</NavLink>
            <NavLink to="/reglas">{t('nav.manual')}</NavLink>
          </nav>
          <div className="hb-langs" role="group" aria-label={t('nav.language')}>
            {LANGS.map((l) => <button key={l.id} aria-pressed={lang === l.id} onClick={() => setLang(l.id)}>{l.label}</button>)}
          </div>
        </header>
        <main className="hb-main">{children}</main>
        <footer className="hb-footer">HITBACK World Tour. {t('nav.tagline')}</footer>
      </div>
    </>
  );
}

/** The TV: nothing to press here, the GM runs everything from the app. */
function TvLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="hb-scene"><Vinyl /></div>
      <div className="hb-shell"><main className="hb-main hb-tv">{children}</main></div>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout><HomePage /></Layout>} />
        <Route path="/tv" element={<TvLayout><GameDisplay /></TvLayout>} />
        <Route path="/sala" element={<Navigate to="/tv" replace />} />
        <Route path="/reglas" element={<Layout><RulesPage /></Layout>} />
        <Route path="/join" element={<Layout><JoinPage /></Layout>} />
        <Route path="/play" element={<Layout><PlayerPage /></Layout>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function HomePage() {
  const { t } = useI18n();
  return (
    <div className="hb-sections">
      <Stage />
      <section className="hb-hero">
        <div className="hb-stack">
          <h1 className="hb-h1">{t('home.title')}</h1>
          <p className="hb-lead">{t('home.lead')}</p>
          <div className="hb-row">
            <Link to="/tv" className="hb-btn primary">{t('home.ctaTv')}</Link>
            <Link to="/join" className="hb-btn">{t('home.ctaJoin')}</Link>
          </div>
          <p className="hb-muted hb-small">{t('home.facts')}</p>
        </div>
        <Vinyl playing />
      </section>

      <section className="hb-glass hb-panel hb-stack">
        <h2 className="hb-h2">{t('home.startTitle')}</h2>
        <ol className="hb-steps">{['s1', 's2', 's3', 's4'].map((k) => <li key={k}>{t(`home.${k}`)}</li>)}</ol>
      </section>

      <section className="hb-stack">
        <h2 className="hb-h2">{t('home.roundTitle')}</h2>
        <div className="hb-three">
          {['r1', 'r2', 'r3'].map((k) => (
            <div key={k} className="hb-tight"><h3 className="hb-h3">{t(`home.${k}t`)}</h3><p className="hb-muted">{t(`home.${k}d`)}</p></div>
          ))}
        </div>
      </section>

      <section className="hb-glass hb-panel hb-stack">
        <h2 className="hb-h2">{t('home.rulesTitle')}</h2>
        <div className="hb-defs">
          {['bets', 'hype', 'backstage', 'bside'].map((k) => (
            <div key={k}><h3 className="hb-h3">{t(`home.${k}T`)}</h3><p className="hb-muted">{t(`home.${k}D`)}</p></div>
          ))}
        </div>
      </section>

      <section className="hb-stack">
        <h2 className="hb-h2">{t('home.readyTitle')}</h2>
        <div className="hb-row">
          <Link to="/tv" className="hb-btn primary">{t('home.ctaTv')}</Link>
          <Link to="/reglas" className="hb-btn">{t('home.fullManual')}</Link>
        </div>
      </section>
    </div>
  );
}
