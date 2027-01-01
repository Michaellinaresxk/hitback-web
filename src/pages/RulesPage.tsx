import { Link } from 'react-router-dom';
import CardIcon from '../components/CardIcon';
import { REACTION_CARDS } from '../data/reactionCards';
import { useI18n } from '../i18n/useI18n';
import { fill } from '../utils/reactionEffects';

const SECTIONS = ['goal', 'round', 'bets', 'tour', 'hype', 'backstage', 'bside'];

export default function RulesPage() {
  const { t } = useI18n();
  // Same sentences the game shows, with generic names instead of real players.
  const names = { holder: 'Ana', target: 'Leo', leader: 'Leo', recipient: 'Eva' };
  return (
    <div className="hb-sections">
      <header className="hb-stack">
        <h1 className="hb-h1">{t('rules.title')}</h1>
        <p className="hb-lead">{t('rules.lead')}</p>
      </header>
      <section className="hb-glass hb-panel hb-defs">
        {SECTIONS.map((k) => (
          <div key={k}><h2 className="hb-h3">{t(`rules.${k}T`)}</h2><p className="hb-muted" style={{ marginTop: 6 }}>{t(`rules.${k}D`)}</p></div>
        ))}
      </section>
      <section className="hb-stack">
        <h2 className="hb-h2">{t('rules.cardsT')}</h2>
        <div className="hb-defs">
          {Object.entries(REACTION_CARDS).map(([type, card]) => (
            <div key={type} className="hb-result" style={{ display: 'flex', gap: 16 }}>
              <CardIcon cardType={type} />
              <div>
                <h3 className="hb-h3">{card.label}</h3>
                <p className="hb-muted">{fill(t(`cards.effects.${type === 'COPYRIGHTS' ? 'COPYRIGHTS_PREVIEW' : type}`), names)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="hb-row">
        <h2 className="hb-h2">{t('rules.ready')}</h2>
        <Link to="/sala" className="hb-btn primary">{t('rules.play')}</Link>
      </section>
    </div>
  );
}
