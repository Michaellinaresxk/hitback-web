import { BrowserRouter, Routes, Route, NavLink, Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import GameDisplay from './pages/GameDisplay';
import RulesPage from './pages/RulesPage';

function Layout({ children }: { children: ReactNode }) {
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
        <nav style={nav}>
          <NavLink to="/" end style={({isActive}) => navLink(isActive)}>Jugar</NavLink>
          <NavLink to="/reglas" style={({isActive}) => navLink(isActive)}>Reglas & Manual</NavLink>
        </nav>
      </header>
      <main style={{ position: 'relative', zIndex: 2 }}>{children}</main>
      <footer style={footer}>
        <span>HITBACK</span>
        <span style={{opacity:.5}}>Música · Competencia · Tour</span>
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
      </Routes>
    </BrowserRouter>
  );
}

function HomePage() {
  return (
    <div style={page}>
      <section style={hero}>
        <div style={heroCopy}>
          <div style={eyebrow}>EL JUEGO MUSICAL EN VIVO</div>
          <h1 style={heroTitle}>Escucha. <span style={{color:'#E879F9'}}>Reconoce.</span><br/>Conquista el tour.</h1>
          <p style={heroLead}>
            HITBACK convierte tu fiesta en un tour mundial. La pantalla muestra el escenario,
            los celulares son los controles y la música decide quién avanza.
          </p>
          <div style={{display:'flex', gap:12, flexWrap:'wrap', marginTop:28}}>
            <Link to="/sala" style={btnPrimary}>Crear / Abrir sala</Link>
            <Link to="/reglas" style={btnSecondary}>Ver reglas</Link>
          </div>
        </div>
        <div style={heroCard}>
          <div style={heroCardInner}>
            <div style={{fontSize:13, letterSpacing:2, opacity:.65, fontWeight:800}}>MODO STREAMING</div>
            <div style={{fontSize:40, fontWeight:900, marginTop:10, lineHeight:1.05}}>La TV muestra.<br/><span style={{color:'#C084FC'}}>El cel controla.</span></div>
            <div style={miniSteps}>
              <MiniStep n="1" text="Crea la sala en la web" />
              <MiniStep n="2" text="Conecta Expo con el código" />
              <MiniStep n="3" text="Responde primero y gana el punto" />
            </div>
          </div>
        </div>
      </section>

      <section style={section}>
        <div style={sectionHead}>
          <div style={eyebrow}>CÓMO SE JUEGA</div>
          <h2 style={sectionTitle}>Simple de entender. Brutal de jugar.</h2>
        </div>
        <div style={cards3}>
          <InfoCard icon="🎧" title="Escucha" text="La web reproduce el audio en la pantalla. Todos escuchan la misma pista al mismo tiempo." />
          <InfoCard icon="⚡" title="Responde" text="Desde el celular eliges la opción correcta. El primer acierto gana el punto." />
          <InfoCard icon="✈️" title="Avanza" text="El ganador viaja a una nueva ciudad del World Tour, desbloquea hype y sigue la partida." />
        </div>
      </section>

      <section style={section}>
        <div style={split}>
          <div style={panel}>
            <div style={eyebrow}>FLUJO</div>
            <h3 style={{fontSize:30, fontWeight:900, margin:'10px 0 16px'}}>Una ronda HITBACK</h3>
            <FlowRow n="01" title="Sala" text="La web crea el código. El host lo ingresa en Expo (modo Streaming)." />
            <FlowRow n="02" title="Ronda" text="Desde el celular se inicia la ronda y se reproduce la canción." />
            <FlowRow n="03" title="Respuesta" text="Los jugadores responden. El primero en acertar se lleva el punto." />
            <FlowRow n="04" title="Tour" text="Se muestra la ciudad/venue. Se decide Hype (Teaser o Lanzar disco) y continúa." />
          </div>
          <div style={panelAccent}>
            <div style={eyebrow}>MANUAL</div>
            <h3 style={{fontSize:30, fontWeight:900, margin:'10px 0 12px'}}>Reglas, cartas y modos</h3>
            <p style={{opacity:.82, lineHeight:1.8, fontSize:17, margin:0}}>
              Consulta el manual completo: puntuación, apuestas, World Tour, Hype, Backstage y reglas del juego.
            </p>
            <Link to="/reglas" style={{...btnPrimary, display:'inline-block', marginTop:22}}>Abrir manual</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function MiniStep({n, text}:{n:string;text:string}) {
  return <div style={{display:'flex', gap:12, alignItems:'center'}}><div style={miniN}>{n}</div><div style={{opacity:.86}}>{text}</div></div>;
}
function InfoCard({icon,title,text}:{icon:string;title:string;text:string}) {
  return <div style={card}><div style={{fontSize:30}}>{icon}</div><div style={{fontSize:24, fontWeight:900, marginTop:10}}>{title}</div><p style={{opacity:.78, lineHeight:1.75, margin:'10px 0 0'}}>{text}</p></div>;
}
function FlowRow({n,title,text}:{n:string;title:string;text:string}) {
  return <div style={flowRow}><div style={flowN}>{n}</div><div><div style={{fontWeight:800, fontSize:17}}>{title}</div><div style={{opacity:.74, lineHeight:1.7, marginTop:4}}>{text}</div></div></div>;
}

const shell: React.CSSProperties = { minHeight:'100vh', background:'#09090F', color:'#F8FAFC', fontFamily:'Inter, system-ui, sans-serif', position:'relative', overflow:'hidden' };
const bgGlowA: React.CSSProperties = { position:'absolute', top:-120, right:-80, width:420, height:420, background:'radial-gradient(circle, rgba(232,121,249,.28) 0%, rgba(232,121,249,0) 70%)', pointerEvents:'none' };
const bgGlowB: React.CSSProperties = { position:'absolute', top:300, left:-120, width:420, height:420, background:'radial-gradient(circle, rgba(99,102,241,.25) 0%, rgba(99,102,241,0) 70%)', pointerEvents:'none' };
const header: React.CSSProperties = { position:'sticky', top:0, zIndex:5, display:'flex', justifyContent:'space-between', alignItems:'center', gap:16, padding:'18px 28px', backdropFilter:'blur(12px)', background:'rgba(9,9,15,.72)', borderBottom:'1px solid rgba(255,255,255,.06)' };
const logo: React.CSSProperties = { fontSize:28, fontWeight:900, letterSpacing:1.5 };
const logoTag: React.CSSProperties = { fontSize:12, fontWeight:800, letterSpacing:2.5, color:'#C084FC' };
const nav: React.CSSProperties = { display:'flex', gap:10, flexWrap:'wrap' };
const navLink = (active:boolean): React.CSSProperties => ({ textDecoration:'none', color: active ? '#fff' : '#CBD5E1', padding:'10px 14px', borderRadius:12, background: active ? 'rgba(99,102,241,.25)' : 'transparent', border:`1px solid ${active ? 'rgba(129,140,248,.45)' : 'rgba(255,255,255,.08)'}`, fontWeight:700, fontSize:14 });
const page: React.CSSProperties = { maxWidth:1280, margin:'0 auto', padding:'28px 24px 60px' };
const hero: React.CSSProperties = { display:'grid', gridTemplateColumns:'minmax(0,1.3fr) minmax(320px,.9fr)', gap:24, alignItems:'stretch', padding:'28px 0 10px' };
const heroCopy: React.CSSProperties = { padding:'24px 0' };
const eyebrow: React.CSSProperties = { fontSize:12, fontWeight:800, letterSpacing:2.4, color:'#C084FC' };
const heroTitle: React.CSSProperties = { fontSize:'clamp(40px,6vw,76px)', lineHeight:0.98, fontWeight:900, margin:'16px 0 18px', letterSpacing:-1 };
const heroLead: React.CSSProperties = { fontSize:20, lineHeight:1.8, opacity:.8, maxWidth:700, margin:0 };
const heroCard: React.CSSProperties = { background:'linear-gradient(180deg, rgba(99,102,241,.18), rgba(232,121,249,.08))', border:'1px solid rgba(255,255,255,.1)', borderRadius:28, padding:2 };
const heroCardInner: React.CSSProperties = { background:'linear-gradient(180deg,#171428,#100F1A)', borderRadius:26, padding:28, height:'100%', boxSizing:'border-box' };
const miniSteps: React.CSSProperties = { display:'grid', gap:14, marginTop:28 };
const miniN: React.CSSProperties = { width:30, height:30, borderRadius:9, background:'#6366F1', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900, fontSize:13 };
const section: React.CSSProperties = { marginTop:34 };
const sectionHead: React.CSSProperties = { marginBottom:18 };
const sectionTitle: React.CSSProperties = { fontSize:'clamp(28px,4vw,44px)', fontWeight:900, margin:'10px 0 0', letterSpacing:-0.5 };
const cards3: React.CSSProperties = { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:16 };
const card: React.CSSProperties = { background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.08)', borderRadius:22, padding:24, backdropFilter:'blur(8px)' };
const split: React.CSSProperties = { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(300px, 1fr))', gap:16 };
const panel: React.CSSProperties = { background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.08)', borderRadius:24, padding:28 };
const panelAccent: React.CSSProperties = { background:'linear-gradient(180deg, rgba(232,121,249,.12), rgba(99,102,241,.08))', border:'1px solid rgba(192,132,252,.25)', borderRadius:24, padding:28 };
const flowRow: React.CSSProperties = { display:'flex', gap:14, padding:'14px 0', borderBottom:'1px solid rgba(255,255,255,.06)' };
const flowN: React.CSSProperties = { color:'#C084FC', fontWeight:900, fontSize:13, letterSpacing:1, minWidth:28, paddingTop:2 };
const btnPrimary: React.CSSProperties = { textDecoration:'none', padding:'14px 22px', borderRadius:14, border:'1px solid #7C3AED', background:'#7C3AED', color:'#fff', fontWeight:800, fontSize:16 };
const btnSecondary: React.CSSProperties = { ...btnPrimary, background:'transparent', borderColor:'rgba(255,255,255,.18)', color:'#F8FAFC' };
const footer: React.CSSProperties = { display:'flex', justifyContent:'space-between', gap:12, padding:'22px 28px', borderTop:'1px solid rgba(255,255,255,.06)', color:'#94A3B8', fontSize:13, position:'relative', zIndex:2 };
