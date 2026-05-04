const ARASAAC_BASE = 'https://api.arasaac.org/v1/pictograms';
const ARASAAC_STATIC = 'https://static.arasaac.org/pictograms';

const pictoCache = new Map<string, string | null>();

export async function getPictogramUrl(keyword: string): Promise<string | null> {
  if (pictoCache.has(keyword)) return pictoCache.get(keyword)!;
  
  try {
    const encoded = encodeURIComponent(keyword);
    const res = await fetch(`${ARASAAC_BASE}/es/bestsearch/${encoded}`);
    
    if (!res.ok) throw new Error('ARASAAC no disponible');
    
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      pictoCache.set(keyword, null);
      return null;
    }
    
    const id = data[0]._id;
    const url = `${ARASAAC_STATIC}/${id}/${id}_300.png`;
    pictoCache.set(keyword, url);
    return url;
  } catch {
    pictoCache.set(keyword, null);
    return null;
  }
}

export const FALLBACK_EMOJIS: Record<string, string> = {
  pelota: '⚽', caminar: '🚶', correr: '🏃', dibujar: '✏️',
  cantar: '🎵', bailar: '💃', saltar: '🦘', aplaudir: '👏',
  escuchar: '👂', hablar: '💬', mirar: '👀', tocar: '✋',
  default: '🎯', lego: '🧱', bloques: '🧱', tijeras: '✂️',
  pegamento: '🧪', papel: '📄', colores: '🎨'
};
