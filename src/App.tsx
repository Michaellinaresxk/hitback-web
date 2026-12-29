import { BrowserRouter, Routes, Route, NavLink, Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import GameDisplay from './pages/GameDisplay';
import RulesPage from './pages/RulesPage';
import JoinPage from './pages/JoinPage';
import PlayerPage from './pages/PlayerPage';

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
          <NavLink to="/" end style={({isActive}) => navLink(isActive)}>Inicio</NavLink>
          <NavLink to="/sala" style={({isActive}) => navLink(isActive)}>TV / Sala</NavLink>
          <NavLink to="/join" style={({isActive}) => navLink(isActive)}>Unirme</NavLink>
          <NavLink to="/reglas" style={({isActive}) => navLink(isActive)}>Manual</NavLink>
        </nav>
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
  return (
    <div style={page}>
      <section style={hero} className="hb-hero">
        <div style={heroPhoto} />
        <div style={heroOverlay} />
        <motion.div style={heroCopy} initial="hidden" animate="show" variants={fadeUp}>
          <div style={eyebrow}>🎵 EL JUEGO MUSICAL EN VIVO · STREAMING MODE</div>
          <h1 style={heroTitle}>Escucha.<br/><span style={{color:'#E879F9'}}>Reconoce.</span><br/>Conquista el tour.</h1>
          <p style={heroLead}>
            HITBACK convierte tu fiesta en un <b>World Tour musical</b>. La TV es el escenario,
            los celulares son los controles y la música decide quién avanza de ciudad en ciudad.
          </p>
          <div style={{display:'flex', gap:12, flexWrap:'wrap', marginTop:28}}>
            <Link to="/sala" style={btnPrimary}>📺 Crear sala (TV)</Link>
            <Link to="/join" style={btnSecondary}>📱 Unirme como jugador</Link>
            <Link to="/reglas" style={btnGhost}>📖 Ver manual</Link>
          </div>
          <div style={{display:'flex', gap:10, flexWrap:'wrap', marginTop:22}}>
            <span style={heroPill}>2–8 jugadores</span>
            <span style={heroPill}>20 ciudades</span>
            <span style={heroPill}>B-Side · Hype · Backstage</span>
          </div>
        </motion.div>

        <motion.div style={heroCard} initial={{opacity:0, y:30}} animate={{opacity:1, y:0}} transition={{duration:.7, delay:.15}}>
          <div style={heroCardInner}>
            <div style={{fontSize:13, letterSpacing:2, opacity:.65, fontWeight:800}}>CÓMO EMPIEZA EL SHOW</div>
            <div style={{fontSize:38, fontWeight:900, marginTop:10, lineHeight:1.05}}>La TV muestra.<br/><span style={{color:'#C084FC'}}>El cel responde.</span></div>
            <div style={miniSteps}>
              <MiniStep n="1" text="La TV crea la sala y muestra el código/QR." />
              <MiniStep n="2" text="El GM abre Expo (Streaming) y conecta la sesión." />
              <MiniStep n="3" text="Los jugadores escanean el QR y eligen su nombre." />
              <MiniStep n="4" text="Suena la canción: el primero en acertar gana la ronda." />
            </div>
            <div style={{marginTop:20, padding:14, borderRadius:14, background:'rgba(124,58,237,.16)', border:'1px solid rgba(167,139,250,.22)', fontSize:13, lineHeight:1.7, color:'#DDD6FE'}}>
              💡 <b>Tip:</b> deja la web en la TV/proyector. Cada jugador usa su celular para responder.
            </div>
          </div>
        </motion.div>
      </section>

      <section style={section}>
        <div style={sectionHead}>
          <div style={eyebrow}>MODOS Y ROLES</div>
          <h2 style={sectionTitle}>Un show, tres pantallas.</h2>
        </div>
        <div style={cards3}>
          <InfoCard icon="📺" title="TV / Sala (Web)" text="La pantalla principal. Muestra código QR, ronda, audio, ciudad, hype, backstage y tabla de posiciones." />
          <InfoCard icon="🎛️" title="GM / Tour Manager (Expo)" text="Controla la partida: crea sesión, lanza rondas, resuelve y avanza el tour. Es el árbitro del show." />
          <InfoCard icon="📱" title="Jugador (Celular web)" text="Escanea el QR, reclama su nombre y responde rápido. También puede resolver su Hype o Backstage cuando le toca." />
        </div>
      </section>

      <section style={section}>
        <div style={sectionHead}>
          <div style={eyebrow}>LO QUE PASA EN CADA RONDA</div>
          <h2 style={sectionTitle}>Simple de entender. Brutal de jugar.</h2>
        </div>
        <div style={cards3}>
          <InfoCard icon="🎧" title="Escucha" text="Suena un fragmento en la TV. Todos escuchan la misma pista al mismo tiempo." />
          <InfoCard icon="⚡" title="Responde primero" text="Elige la opción correcta en tu celular. La primera respuesta correcta gana el punto." />
          <InfoCard icon="✈️" title="Viaja por el tour" text="El ganador avanza en su ruta World Tour, llega a una ciudad y vive el momento (Hype/Backstage)." />
        </div>
      </section>

      <section style={section}>
        <div style={split}>
          <div style={panel}>
            <div style={eyebrow}>REGLAS CLAVE</div>
            <h3 style={{fontSize:30, fontWeight:900, margin:'10px 0 16px'}}>Lo que hace único a HITBACK</h3>
            <FeatureRow icon="🅱️" title="B-SIDE (Lost Streak)" text="Si fallas 2 veces seguidas, entras en B-SIDE: un comeback con presión. La racha se ve en pantalla." />
            <FeatureRow icon="💿" title="Hype (Teaser / Lanzar disco)" text="Al llegar a ciudades, decides: Teaser sube hype; Lanzar disco convierte hype en fans/puntos." />
            <FeatureRow icon="🎟️" title="Backstage / Reaction Cards" text="En paradas especiales (3/6/9/12/15/18) robas una carta: Mute, Duel, Stop Blast, Featuring, etc." />
            <FeatureRow icon="🏆" title="Cómo se gana" text="Gana quien llegue a 30 puntos o a la posición 21 del World Tour (según la partida)." />
          </div>
          <div style={panelAccent}>
            <div style={eyebrow}>WORLD TOUR</div>
            <h3 style={{fontSize:30, fontWeight:900, margin:'10px 0 12px'}}>20 ciudades. 4 actos. 1 headliner.</h3>
            <p style={{opacity:.82, lineHeight:1.8, fontSize:17, margin:0}}>
              Cada jugador recorre su propia ruta: Underground → The Buzz → Going Global → Headliner.
              Cada acierto es una nueva parada, una ciudad y una historia.
            </p>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginTop:18}}>
              <CityChip emoji="🎸" name="Underground" />
              <CityChip emoji="📡" name="The Buzz" />
              <CityChip emoji="🌍" name="Going Global" />
              <CityChip emoji="🏟️" name="Headliner" />
            </div>
            <div style={{display:'flex', gap:10, flexWrap:'wrap', marginTop:22}}>
              <Link to="/sala" style={{...btnPrimary, display:'inline-block'}}>Abrir TV / Sala</Link>
              <Link to="/reglas" style={{...btnSecondary, display:'inline-block'}}>Manual completo</Link>
            </div>
          </div>
        </div>
      </section>

      <section style={section}>
        <div style={{...panel, backgroundImage:'linear-gradient(90deg, rgba(10,10,30,.82), rgba(10,10,30,.45)), url(https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1600&q=80)', backgroundSize:'cover', backgroundPosition:'center', padding:'34px 28px'}}>
          <div style={eyebrow}>LISTO PARA TOCAR</div>
          <h2 style={{fontSize:'clamp(28px,4vw,48px)', fontWeight:900, margin:'10px 0 10px', lineHeight:1.05}}>La próxima parada<br/>la decide la música.</h2>
          <p style={{opacity:.82, maxWidth:700, lineHeight:1.8, margin:0}}>Crea la sala, conecta el GM, reparte el QR y deja que el tour empiece.</p>
          <div style={{display:'flex', gap:12, flexWrap:'wrap', marginTop:22}}>
            <Link to="/sala" style={btnPrimary}>🎤 Empezar ahora</Link>
            <Link to="/join" style={btnSecondary}>Tengo un código</Link>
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

const shell: React.CSSProperties = { minHeight:'100vh', background:'#09090F', color:'#F8FAFC', fontFamily:'Inter, system-ui, sans-serif', position:'relative', overflow:'hidden' };
const bgGlowA: React.CSSProperties = { position:'absolute', top:-120, right:-80, width:420, height:420, background:'radial-gradient(circle, rgba(232,121,249,.28) 0%, rgba(232,121,249,0) 70%)', pointerEvents:'none' };
const bgGlowB: React.CSSProperties = { position:'absolute', top:300, left:-120, width:420, height:420, background:'radial-gradient(circle, rgba(99,102,241,.25) 0%, rgba(99,102,241,0) 70%)', pointerEvents:'none' };
const header: React.CSSProperties = { position:'sticky', top:0, zIndex:5, display:'flex', justifyContent:'space-between', alignItems:'center', gap:16, padding:'18px 28px', backdropFilter:'blur(12px)', background:'rgba(9,9,15,.72)', borderBottom:'1px solid rgba(255,255,255,.06)', flexWrap:'wrap' };
const logo: React.CSSProperties = { fontSize:28, fontWeight:900, letterSpacing:1.5 };
const logoTag: React.CSSProperties = { fontSize:12, fontWeight:800, letterSpacing:2.5, color:'#C084FC' };
const nav: React.CSSProperties = { display:'flex', gap:10, flexWrap:'wrap' };
const navLink = (active:boolean): React.CSSProperties => ({ textDecoration:'none', color: active ? '#fff' : '#CBD5E1', padding:'10px 14px', borderRadius:12, background: active ? 'rgba(99,102,241,.25)' : 'transparent', border:`1px solid ${active ? 'rgba(129,140,248,.45)' : 'rgba(255,255,255,.08)'}`, fontWeight:700, fontSize:14 });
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
