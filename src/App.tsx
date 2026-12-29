import { BrowserRouter, Routes, Route, NavLink, Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import GameDisplay from './pages/GameDisplay';
import RulesPage from './pages/RulesPage';
import JoinPage from './pages/JoinPage';
import PlayerPage from './pages/PlayerPage';
import { useI18n } from './i18n/useI18n';
import { LANGS } from './i18n';

function Layout({ children }: { children: ReactNode }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div style={shell}>
      <div style={bgGlowA} />
      <div style={bgGlowB} />
      <header style={header}>
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <div style={logo}>HITBACK</div>
            <div style={logoTag}>WORLD TOUR</div>
          </div>
        </Link>
        <div style={{display:'flex', gap:12, alignItems:'center', flexWrap:'wrap'}}>
          <nav style={nav}>
            <NavLink to="/" end style={({isActive}) => navLink(isActive)}>{t('nav.home')}</NavLink>
            <NavLink to="/sala" style={({isActive}) => navLink(isActive)}>{t('nav.tv')}</NavLink>
            <NavLink to="/join" style={({isActive}) => navLink(isActive)}>{t('nav.join')}</NavLink>
            <NavLink to="/reglas" style={({isActive}) => navLink(isActive)}>{t('nav.manual')}</NavLink>
          </nav>
          <div style={{display:'flex', gap:6}}>
            {LANGS.map(l => (
              <button key={l.id} onClick={() => setLang(l.id)} style={{...langBtn, ...(lang===l.id?langBtnActive:{})}} title={l.label}>
                <span style={{fontSize:14}}>{l.flag}</span> {l.label}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main style={{ position: 'relative', zIndex: 2 }}>{children}</main>
      <footer style={footer}>
        <span>HITBACK · World Tour</span>
        <span style={{opacity:.5}}>Música · Competencia · Show en vivo</span>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout><HomePage /></Layout>} />
        <Route path="/sala" element={<Layout><GameDisplay /></Layout>} />
        <Route path="/reglas" element={<Layout><RulesPage /></Layout>} />
        <Route path="/join" element={<Layout><JoinPage /></Layout>} />
        <Route path="/play" element={<Layout><PlayerPage /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

function HomePage() {
  const { t } = useI18n();
  return (
    <div style={page}>
      <section style={hero} className="hb-hero">
        <div style={heroPhoto} />
        <div style={heroOverlay} />
        <motion.div style={heroCopy} initial="hidden" animate="show" variants={fadeUp}>
          <div style={eyebrow}>{t('home.eyebrow')}</div>
          <h1 style={heroTitle}>{t('home.title1')}<br/><span style={{color:'#E879F9'}}>{t('home.title2')}</span><br/>{t('home.title3')}</h1>
          <p style={heroLead}>{t('home.lead')}</p>
          <div style={{display:'flex', gap:12, flexWrap:'wrap', marginTop:28}}>
            <Link to="/sala" style={btnPrimary}>{t('home.ctaTv')}</Link>
            <Link to="/join" style={btnSecondary}>{t('home.ctaJoin')}</Link>
            <Link to="/reglas" style={btnGhost}>{t('home.ctaManual')}</Link>
          </div>
          <div style={{display:'flex', gap:10, flexWrap:'wrap', marginTop:22}}>
            <span style={heroPill}>{t('home.pill1')}</span>
            <span style={heroPill}>{t('home.pill2')}</span>
            <span style={heroPill}>{t('home.pill3')}</span>
          </div>
        </motion.div>

        <motion.div style={heroCard} initial={{opacity:0, y:30}} animate={{opacity:1, y:0}} transition={{duration:.7, delay:.15}}>
          <div style={heroCardInner}>
            <div style={{fontSize:13, letterSpacing:2, opacity:.65, fontWeight:800}}>{t('home.how')}</div>
            <div style={{fontSize:38, fontWeight:900, marginTop:10, lineHeight:1.05}}>{t('home.show1')}<br/><span style={{color:'#C084FC'}}>{t('home.show2')}</span></div>
            <div style={miniSteps}>
              <MiniStep n="1" text={t('home.s1')} />
              <MiniStep n="2" text={t('home.s2')} />
              <MiniStep n="3" text={t('home.s3')} />
              <MiniStep n="4" text={t('home.s4')} />
            </div>
            <div style={{marginTop:20, padding:14, borderRadius:14, background:'rgba(124,58,237,.16)', border:'1px solid rgba(167,139,250,.22)', fontSize:13, lineHeight:1.7, color:'#DDD6FE'}}>
              {t('home.tip')}
            </div>
          </div>
        </motion.div>
      </section>

      <section style={section}>
        <div style={sectionHead}>
          <div style={eyebrow}>{t('home.rolesEy')}</div>
          <h2 style={sectionTitle}>{t('home.rolesTitle')}</h2>
        </div>
        <div style={cards3}>
          <InfoCard icon="📺" title={t('home.role1t')} text={t('home.role1d')} />
          <InfoCard icon="🎛️" title={t('home.role2t')} text={t('home.role2d')} />
          <InfoCard icon="📱" title={t('home.role3t')} text={t('home.role3d')} />
        </div>
      </section>

      <section style={section}>
        <div style={sectionHead}>
          <div style={eyebrow}>{t('home.roundEy')}</div>
          <h2 style={sectionTitle}>{t('home.roundTitle')}</h2>
        </div>
        <div style={cards3}>
          <InfoCard icon="🎧" title={t('home.r1t')} text={t('home.r1d')} />
          <InfoCard icon="⚡" title={t('home.r2t')} text={t('home.r2d')} />
          <InfoCard icon="✈️" title={t('home.r3t')} text={t('home.r3d')} />
        </div>
      </section>

      <section style={section}>
        <div style={split}>
          <div style={panel}>
            <div style={eyebrow}>{t('home.rulesEy')}</div>
            <h3 style={{fontSize:30, fontWeight:900, margin:'10px 0 16px'}}>{t('home.rulesTitle')}</h3>
            <FeatureRow icon="🅱️" title={t('home.bsideT')} text={t('home.bsideD')} />
            <FeatureRow icon="💿" title={t('home.hypeT')} text={t('home.hypeD')} />
            <FeatureRow icon="🎟️" title={t('home.backstageT')} text={t('home.backstageD')} />
            <FeatureRow icon="🏆" title={t('home.winT')} text={t('home.winD')} />
          </div>
          <div style={panelAccent}>
            <div style={eyebrow}>{t('home.tourEy')}</div>
            <h3 style={{fontSize:30, fontWeight:900, margin:'10px 0 12px'}}>{t('home.tourTitle')}</h3>
            <p style={{opacity:.82, lineHeight:1.8, fontSize:17, margin:0}}>{t('home.tourLead')}</p>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginTop:18}}>
              <CityChip emoji="🎸" name="Underground" />
              <CityChip emoji="📡" name="The Buzz" />
              <CityChip emoji="🌍" name="Going Global" />
              <CityChip emoji="🏟️" name="Headliner" />
            </div>
            <div style={{display:'flex', gap:10, flexWrap:'wrap', marginTop:22}}>
              <Link to="/sala" style={{...btnPrimary, display:'inline-block'}}>{t('home.openTv')}</Link>
              <Link to="/reglas" style={{...btnSecondary, display:'inline-block'}}>{t('home.fullManual')}</Link>
            </div>
          </div>
        </div>
      </section>

      <section style={section}>
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px,1fr))', gap:14, marginBottom:16}}>
          <PhotoCard img="https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=900&q=80" label="🎸 Guitarras & riffs" />
          <PhotoCard img="https://images.unsplash.com/photo-1503220317375-aaad61436b1b?auto=format&fit=crop&w=900&q=80" label="✈️ Tour & viaje" />
          <PhotoCard img="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=900&q=80" label="🗺️ Mapa del tour" />
          <PhotoCard img="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80" label="🎤 Escenario en vivo" />
        </div>
        <div style={{...panel, backgroundImage:'linear-gradient(90deg, rgba(10,10,30,.84), rgba(10,10,30,.40)), url(https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1600&q=80)', backgroundSize:'cover', backgroundPosition:'center', padding:'34px 28px'}}>
          <div style={eyebrow}>{t('home.readyEy')}</div>
          <h2 style={{fontSize:'clamp(28px,4vw,48px)', fontWeight:900, margin:'10px 0 10px', lineHeight:1.05, whiteSpace:'pre-line'}}>{t('home.readyTitle')}</h2>
          <p style={{opacity:.82, maxWidth:700, lineHeight:1.8, margin:0}}>{t('home.readyLead')}</p>
          <div style={{display:'flex', gap:12, flexWrap:'wrap', marginTop:22}}>
            <Link to="/sala" style={btnPrimary}>{t('home.startNow')}</Link>
            <Link to="/join" style={btnSecondary}>{t('home.haveCode')}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function MiniStep({n, text}:{n:string;text:string}) {
  return <div style={{display:'flex', gap:12, alignItems:'center'}}><div style={miniN}>{n}</div><div style={{opacity:.86, lineHeight:1.6}}>{text}</div></div>;
}
function InfoCard({icon,title,text}:{icon:string;title:string;text:string}) {
  return (
    <motion.div style={card} initial={{opacity:0, y:20}} whileInView={{opacity:1, y:0}} viewport={{once:true}} transition={{duration:.45}}>
      <div style={{fontSize:30}}>{icon}</div>
      <div style={{fontSize:24, fontWeight:900, marginTop:10}}>{title}</div>
      <p style={{opacity:.78, lineHeight:1.75, margin:'10px 0 0'}}>{text}</p>
    </motion.div>
  );
}
function FeatureRow({icon,title,text}:{icon:string;title:string;text:string}) {
  return (
    <div style={flowRow}>
      <div style={{fontSize:22, minWidth:30}}>{icon}</div>
      <div>
        <div style={{fontWeight:800, fontSize:17}}>{title}</div>
        <div style={{opacity:.74, lineHeight:1.7, marginTop:4}}>{text}</div>
      </div>
    </div>
  );
}
function CityChip({emoji,name}:{emoji:string;name:string}) {
  return <div style={{padding:'12px 14px', borderRadius:14, background:'rgba(255,255,255,.06)', border:'1px solid rgba(255,255,255,.08)', fontWeight:800}}> <span style={{marginRight:8}}>{emoji}</span>{name}</div>;
}
function PhotoCard({img,label}:{img:string;label:string}) {
  return (
    <div style={{position:'relative', minHeight:170, borderRadius:20, overflow:'hidden', border:'1px solid rgba(255,255,255,.08)'}}>
      <div style={{position:'absolute', inset:0, backgroundImage:`linear-gradient(180deg, rgba(0,0,0,.05), rgba(0,0,0,.65)), url(${img})`, backgroundSize:'cover', backgroundPosition:'center'}} />
      <div style={{position:'absolute', left:14, bottom:14, fontWeight:900, fontSize:15, textShadow:'0 2px 10px rgba(0,0,0,.6)'}}>{label}</div>
    </div>
  );
}

const shell: React.CSSProperties = { minHeight:'100vh', background:'#09090F', color:'#F8FAFC', fontFamily:'Inter, system-ui, sans-serif', position:'relative', overflow:'hidden' };
const bgGlowA: React.CSSProperties = { position:'absolute', top:-120, right:-80, width:420, height:420, background:'radial-gradient(circle, rgba(232,121,249,.28) 0%, rgba(232,121,249,0) 70%)', pointerEvents:'none' };
const bgGlowB: React.CSSProperties = { position:'absolute', top:300, left:-120, width:420, height:420, background:'radial-gradient(circle, rgba(99,102,241,.25) 0%, rgba(99,102,241,0) 70%)', pointerEvents:'none' };
const header: React.CSSProperties = { position:'sticky', top:0, zIndex:5, display:'flex', justifyContent:'space-between', alignItems:'center', gap:16, padding:'16px 24px', backdropFilter:'blur(12px)', background:'rgba(9,9,15,.72)', borderBottom:'1px solid rgba(255,255,255,.06)', flexWrap:'wrap' };
const logo: React.CSSProperties = { fontSize:28, fontWeight:900, letterSpacing:1.5 };
const logoTag: React.CSSProperties = { fontSize:12, fontWeight:800, letterSpacing:2.5, color:'#C084FC' };
const nav: React.CSSProperties = { display:'flex', gap:10, flexWrap:'wrap' };
const navLink = (active:boolean): React.CSSProperties => ({ textDecoration:'none', color: active ? '#fff' : '#CBD5E1', padding:'10px 14px', borderRadius:12, background: active ? 'rgba(99,102,241,.25)' : 'transparent', border:`1px solid ${active ? 'rgba(129,140,248,.45)' : 'rgba(255,255,255,.08)'}`, fontWeight:700, fontSize:14 });
const langBtn: React.CSSProperties = { padding:'8px 10px', borderRadius:10, border:'1px solid rgba(255,255,255,.12)', background:'rgba(255,255,255,.04)', color:'#E2E8F0', fontWeight:800, fontSize:12, cursor:'pointer' };
const langBtnActive: React.CSSProperties = { background:'rgba(124,58,237,.35)', border:'1px solid rgba(167,139,250,.6)', color:'#fff' };
const page: React.CSSProperties = { maxWidth:1280, margin:'0 auto', padding:'28px 24px 60px' };
const hero: React.CSSProperties = { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(300px, 1fr))', gap:24, alignItems:'stretch', padding:'28px 10px 10px', position:'relative', borderRadius:32, overflow:'hidden' };
const heroPhoto: React.CSSProperties = { position:'absolute', inset:0, backgroundImage:'linear-gradient(90deg, rgba(9,9,15,.92) 0%, rgba(9,9,15,.72) 45%, rgba(9,9,15,.35) 100%), url(https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1800&q=80)', backgroundSize:'cover', backgroundPosition:'center', filter:'saturate(1.05)' };
const heroOverlay: React.CSSProperties = { position:'absolute', inset:0, background:'radial-gradient(circle at 70% 20%, rgba(232,121,249,.20), transparent 35%)' };
const heroCopy: React.CSSProperties = { padding:'28px 8px 28px 8px', position:'relative', zIndex:2 };
const eyebrow: React.CSSProperties = { fontSize:12, fontWeight:800, letterSpacing:2.4, color:'#C084FC' };
const heroTitle: React.CSSProperties = { fontSize:'clamp(40px,6vw,78px)', lineHeight:0.96, fontWeight:900, margin:'16px 0 18px', letterSpacing:-1.5 };
const heroLead: React.CSSProperties = { fontSize:20, lineHeight:1.8, opacity:.86, maxWidth:720, margin:0 };
const heroPill: React.CSSProperties = { padding:'8px 12px', borderRadius:999, background:'rgba(255,255,255,.07)', border:'1px solid rgba(255,255,255,.1)', fontSize:12, fontWeight:800 };
const heroCard: React.CSSProperties = { background:'linear-gradient(180deg, rgba(99,102,241,.22), rgba(232,121,249,.10))', border:'1px solid rgba(255,255,255,.12)', borderRadius:28, padding:2, position:'relative', zIndex:2 };
const heroCardInner: React.CSSProperties = { background:'linear-gradient(180deg,rgba(23,20,40,.96),rgba(16,15,26,.96))', borderRadius:26, padding:28, height:'100%', boxSizing:'border-box', backdropFilter:'blur(8px)' };
const miniSteps: React.CSSProperties = { display:'grid', gap:14, marginTop:28 };
const miniN: React.CSSProperties = { width:30, height:30, borderRadius:9, background:'linear-gradient(135deg,#7C3AED,#EC4899)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900, fontSize:13, flexShrink:0 };
const section: React.CSSProperties = { marginTop:34 };
const sectionHead: React.CSSProperties = { marginBottom:18 };
const sectionTitle: React.CSSProperties = { fontSize:'clamp(28px,4vw,46px)', fontWeight:900, margin:'10px 0 0', letterSpacing:-0.5 };
const cards3: React.CSSProperties = { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:16 };
const card: React.CSSProperties = { background:'rgba(255,255,255,.04)', border:'1px solid rgba(255,255,255,.08)', borderRadius:22, padding:24, backdropFilter:'blur(8px)' };
const split: React.CSSProperties = { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(300px, 1fr))', gap:16 };
const panel: React.CSSProperties = { background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.08)', borderRadius:24, padding:28 };
const panelAccent: React.CSSProperties = { background:'linear-gradient(180deg, rgba(232,121,249,.12), rgba(99,102,241,.08))', border:'1px solid rgba(192,132,252,.25)', borderRadius:24, padding:28 };
const flowRow: React.CSSProperties = { display:'flex', gap:14, padding:'14px 0', borderBottom:'1px solid rgba(255,255,255,.06)' };
const btnPrimary: React.CSSProperties = { textDecoration:'none', padding:'14px 22px', borderRadius:14, border:'1px solid #7C3AED', background:'linear-gradient(135deg,#7C3AED,#6366F1)', color:'#fff', fontWeight:800, fontSize:16, boxShadow:'0 10px 28px rgba(124,58,237,.28)' };
const btnSecondary: React.CSSProperties = { ...btnPrimary, background:'rgba(255,255,255,.04)', border:'1px solid rgba(255,255,255,.18)', boxShadow:'none', color:'#F8FAFC' };
const btnGhost: React.CSSProperties = { ...btnPrimary, background:'transparent', border:'1px solid transparent', boxShadow:'none', color:'#D8B4FE', padding:'14px 10px' };
const footer: React.CSSProperties = { display:'flex', justifyContent:'space-between', gap:12, padding:'22px 28px', borderTop:'1px solid rgba(255,255,255,.06)', color:'#94A3B8', fontSize:13, position:'relative', zIndex:2, flexWrap:'wrap' };
