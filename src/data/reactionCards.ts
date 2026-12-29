export type ReactionCardType =
  | 'MUTE' | 'DUEL' | 'STOP_BLAST' | 'FEATURING' | 'ALLIANCE'
  | 'COPYRIGHTS' | 'CHARITY_SHOW' | 'ROYALTIES' | 'ARTIST_HOLD'
  | 'SOLD_OUT' | 'BAD_REVIEW' | 'MANAGEMENT_FEE' | 'RECORD_DEAL';

export const REACTION_CARDS: Record<ReactionCardType, {emoji:string; label:string; description:string; color:string; vibe:string}> = {
  MUTE: { emoji:'❄️', label:'MUTE', description:'Congela al objetivo y le salta el próximo turno.', color:'#64748B', vibe:'Silencio absoluto' },
  DUEL: { emoji:'⚔️', label:'DUEL', description:'Reto 1 vs 1. Solo ustedes dos.', color:'#F97316', vibe:'Head to head' },
  STOP_BLAST: { emoji:'🛑', label:'STOP BLAST', description:'Solo el portador puede responder la próxima ronda.', color:'#EF4444', vibe:'Bloqueo total' },
  FEATURING: { emoji:'🎤', label:'FEATURING', description:'Si el objetivo gana, el portador también gana puntos.', color:'#A855F7', vibe:'Colaboración' },
  ALLIANCE: { emoji:'🤝', label:'ALLIANCE', description:'Si cualquiera acierta, ambos ganan 1 punto.', color:'#3B82F6', vibe:'Team up' },
  COPYRIGHTS: { emoji:'©️', label:'COPYRIGHTS', description:'Roba los puntos de la última ronda a quien los ganó.', color:'#F59E0B', vibe:'Derechos de autor' },
  CHARITY_SHOW: { emoji:'🎸', label:'CHARITY SHOW', description:'El líder le regala 1 punto al último.', color:'#10B981', vibe:'Show benéfico' },
  ROYALTIES: { emoji:'💰', label:'ROYALTIES', description:'Roba 1 punto al líder.', color:'#F59E0B', vibe:'Cobra regalías' },
  ARTIST_HOLD: { emoji:'🔒', label:'ARTIST HOLD', description:'Bloquea al líder por 2 rondas.', color:'#64748B', vibe:'Contrato congelado' },
  SOLD_OUT: { emoji:'🎟️', label:'SOLD OUT', description:'+1 punto extra para ti.', color:'#22C55E', vibe:'Sold out!' },
  BAD_REVIEW: { emoji:'💔', label:'BAD REVIEW', description:'Quien obtiene la carta pierde 1 punto.', color:'#F43F5E', vibe:'Mala crítica' },
  MANAGEMENT_FEE: { emoji:'💼', label:'MANAGEMENT FEE', description:'El manager cobra comisión: pierdes 1 punto.', color:'#6366F1', vibe:'Fee del manager' },
  RECORD_DEAL: { emoji:'✍️', label:'RECORD DEAL', description:'Firma a un jugador: durante 2 rondas ganas sus mismos puntos cuando acierte.', color:'#EAB308', vibe:'Contrato discográfico' },
};
