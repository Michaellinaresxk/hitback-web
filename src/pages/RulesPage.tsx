import { Link } from 'react-router-dom';

export default function RulesPage() {
  return (
    <div style={page}>
      <section style={hero}>
        <div style={eyebrow}>MANUAL</div>
        <h1 style={title}>Reglas <span style={{color:'#E879F9'}}>& Manual</span></h1>
        <p style={lead}>
          Todo lo que necesitas para jugar HITBACK: rondas, puntos, apuestas, World Tour y decisiones de hype.
        </p>
      </section>

      <div style={grid}>
        <Card title="Objetivo" icon="🏆">
          Sé el primero en llegar a la meta de puntos y conquistar el World Tour. Cada acierto suma fans (puntos) y te hace avanzar por ciudades.
        </Card>
        <Card title="Cómo se juega" icon="🎧">
          <List items={[
            'La web muestra la sala y la pantalla de juego.',
            'Los jugadores se conectan desde el celular con el código.',
            'Suena un fragmento de canción y aparece la pregunta.',
            'El primero en acertar gana el punto de la ronda.',
          ]} />
        </Card>
        <Card title="Rondas" icon="⚡">
          <List items={[
            'Cada ronda trae una canción y una pregunta (artista, canción, década, año, etc.).',
            'La respuesta correcta suma puntos.',
            'Si fallas, otro jugador puede intentar (según la ronda).',
            'Después del resultado, el juego avanza al tour.',
          ]} />
        </Card>
        <Card title="Apuestas" icon="🎰">
          Antes de responder puedes apostar tokens para aumentar el riesgo/recompensa. Usa la apuesta cuando estés seguro de tu oído.
        </Card>
        <Card title="World Tour" icon="✈️">
          <List items={[
            'El ganador de la ronda avanza a la siguiente parada.',
            'Cada parada es una ciudad/venue con una historia musical.',
            'El progreso se ve en la pantalla principal (web/TV).',
          ]} />
        </Card>
        <Card title="Hype: Teaser o Disco" icon="💿">
          En ciertas ciudades decides qué hacer con tu hype:
          <div style={{marginTop:10, display:'grid', gap:8}}>
            <div style={pillBox}><b>📣 Teaser</b> — sube tu hype para un lanzamiento más grande.</div>
            <div style={pillBox}><b>💿 Lanzar disco</b> — convierte hype en fans ahora.</div>
          </div>
        </Card>
        <Card title="Control (Streaming)" icon="📱">
          <List items={[
            'Web/TV: muestra el juego, audio y resultados.',
            'Celular: controla inicio, siguiente ronda, audio, respuestas y decisiones.',
            'Para TV, activa el sonido una vez cuando el juego esté listo.',
          ]} />
        </Card>
        <Card title="Consejo" icon="🎵">
          No es solo saber música: es reconocer rápido. Escucha el detalle, confía en tu memoria y pega primero.
        </Card>
      </div>

      <div style={cta}>
        <div>
          <div style={{fontSize:24, fontWeight:900}}>¿Listo para sonar?</div>
          <div style={{opacity:.72, marginTop:6}}>Crea una sala y empieza el tour.</div>
        </div>
        <Link to="/sala" style={btnPrimary}>Ir a jugar</Link>
      </div>
    </div>
  );
}

function Card({title, icon, children}:{title:string; icon:string; children:any}) {
  return (
    <div style={card}>
      <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:12}}>
        <div style={iconBox}>{icon}</div>
        <h2 style={{margin:0, fontSize:24, fontWeight:900}}>{title}</h2>
      </div>
      <div style={{opacity:.82, lineHeight:1.8, fontSize:16}}>{children}</div>
    </div>
  );
}
function List({items}:{items:string[]}) {
  return <ul style={{margin:0, paddingLeft:18, display:'grid', gap:8}}>{items.map((it,i)=><li key={i}>{it}</li>)}</ul>;
}

const page: React.CSSProperties = { maxWidth:1180, margin:'0 auto', padding:'34px 24px 60px' };
const hero: React.CSSProperties = { padding:'10px 0 22px' };
const eyebrow: React.CSSProperties = { fontSize:12, fontWeight:800, letterSpacing:2.4, color:'#C084FC' };
const title: React.CSSProperties = { fontSize:'clamp(38px,6vw,68px)', lineHeight:1, fontWeight:900, margin:'14px 0 14px', letterSpacing:-1 };
const lead: React.CSSProperties = { fontSize:19, lineHeight:1.8, opacity:.8, maxWidth:760, margin:0 };
const grid: React.CSSProperties = { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))', gap:16, marginTop:16 };
const card: React.CSSProperties = { background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.08)', borderRadius:22, padding:24, backdropFilter:'blur(8px)' };
const iconBox: React.CSSProperties = { width:42, height:42, borderRadius:12, background:'rgba(124,58,237,.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 };
const pillBox: React.CSSProperties = { background:'#0F1530', border:'1px solid rgba(255,255,255,.08)', borderRadius:12, padding:'10px 12px' };
const cta: React.CSSProperties = { marginTop:24, padding:24, borderRadius:22, background:'linear-gradient(180deg, rgba(232,121,249,.12), rgba(99,102,241,.08))', border:'1px solid rgba(192,132,252,.25)', display:'flex', justifyContent:'space-between', alignItems:'center', gap:16, flexWrap:'wrap' };
const btnPrimary: React.CSSProperties = { textDecoration:'none', padding:'14px 22px', borderRadius:14, border:'1px solid #7C3AED', background:'#7C3AED', color:'#fff', fontWeight:800, fontSize:16 };
