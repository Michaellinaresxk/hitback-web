import { useState, type CSSProperties } from 'react';
import { REACTION_CARDS, type ReactionCardType } from '../data/reactionCards';

type Player = { id:string; name:string };
type Props = {
  cardType: string;
  ownerName?: string;
  position?: number;
  players?: Player[];
  ownerId?: string;
  canAct?: boolean;
  onUse?: (cardType: string, targetPlayerId?: string) => void;
  onDiscard?: () => void;
};

const NEEDS_TARGET = new Set(['DUEL','FEATURING','ALLIANCE','RECORD_DEAL','COPYRIGHTS','CHARITY_SHOW']);

export default function BackstageCard({ cardType, ownerName, position, players = [], ownerId, canAct, onUse, onDiscard }: Props) {
  const [pickingTarget, setPickingTarget] = useState(false);
  const def = REACTION_CARDS[cardType as ReactionCardType];
  const emoji = def?.emoji || '🎟️';
  const label = def?.label || cardType.replace(/_/g,' ');
  const desc = def?.description || 'Carta backstage del World Tour.';
  const color = def?.color || '#F59E0B';
  const vibe = def?.vibe || 'Backstage';
  const targets = players.filter(p => p.id !== ownerId);

  return (
    <div className="hb-poster" style={{borderRadius:24, border:`1px solid ${color}66`, background:`linear-gradient(135deg, ${color}22 0%, rgba(18,18,40,.96) 45%, rgba(12,14,30,.98) 100%)`, boxShadow:`0 0 50px ${color}18`, overflow:'hidden'}}>
      <div style={{padding:'14px 18px', display:'flex', justifyContent:'space-between', gap:10, alignItems:'center', background:`linear-gradient(90deg, ${color}33, transparent)`, borderBottom:`1px solid ${color}33`}}>
        <div style={{fontSize:12, letterSpacing:2, fontWeight:900, color:'#FDE68A'}}>🎟️ BACKSTAGE PASS · WORLD TOUR</div>
        <div style={{fontSize:12, opacity:.75, fontWeight:700}}>{vibe}</div>
      </div>
      <div style={{padding:20, display:'grid', gridTemplateColumns:'auto 1fr', gap:18, alignItems:'center'}}>
        <div style={{width:96, height:126, borderRadius:18, background:`linear-gradient(180deg, ${color}55, ${color}22)`, border:`1px solid ${color}88`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:52, boxShadow:`0 14px 30px ${color}25`}}>
          {emoji}
        </div>
        <div>
          <div style={{fontSize:'clamp(28px,4vw,42px)', fontWeight:900, lineHeight:1, textShadow:`0 0 26px ${color}40`}}>{label}</div>
          <div style={{marginTop:10, fontSize:16, lineHeight:1.5, opacity:.9}}>{desc}</div>
          <div style={{marginTop:12, display:'flex', gap:8, flexWrap:'wrap'}}>
            {ownerName && <span style={pill('#312E81')}>🎤 {ownerName}</span>}
            {typeof position === 'number' && <span style={pill('#3F1A2F')}>📍 Parada {position}</span>}
            <span style={pill(color + '55')}>🔥 Reaction Card</span>
          </div>
        </div>
      </div>

      {canAct && (
        <div style={{padding:'0 20px 20px'}}>
          {!pickingTarget ? (
            <div style={{display:'flex', gap:10, flexWrap:'wrap'}}>
              <button onClick={() => {
                if (NEEDS_TARGET.has(cardType) && targets.length > 0) { setPickingTarget(true); return; }
                onUse?.(cardType);
              }} style={btnPrimary(color)}>Usar carta</button>
              <button onClick={onDiscard} style={btnGhost}>Descartar</button>
            </div>
          ) : (
            <div>
              <div style={{fontSize:13, opacity:.8, marginBottom:8}}>Elige objetivo:</div>
              <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
                {targets.map(t => (
                  <button key={t.id} onClick={() => { setPickingTarget(false); onUse?.(cardType, t.id); }} style={btnGhost}>{t.name}</button>
                ))}
                <button onClick={() => setPickingTarget(false)} style={{...btnGhost, opacity:.7}}>Cancelar</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const pill = (bg:string): CSSProperties => ({ background:bg, padding:'7px 12px', borderRadius:999, fontSize:12, fontWeight:800, border:'1px solid rgba(255,255,255,.08)' });
const btnPrimary = (color:string): CSSProperties => ({ padding:'12px 18px', borderRadius:14, border:`1px solid ${color}`, background:`linear-gradient(135deg,${color},${color}CC)`, color:'#fff', fontWeight:900, cursor:'pointer' });
const btnGhost: CSSProperties = { padding:'12px 18px', borderRadius:14, border:'1px solid rgba(255,255,255,.15)', background:'rgba(255,255,255,.06)', color:'#fff', fontWeight:800, cursor:'pointer' };
