const walkCache = new Map<string, HTMLImageElement>();
const faceCache = new Map<string, HTMLImageElement>();

const HEROES = ["aj", "ortizem", "voltrix"] as const;
const FACES = ["aj", "ortizem", "voltrix", "nia", "kes", "sable", "mara", "hex", "riot"] as const;

function load(src: string) {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  return img;
}

export function loadSprites() {
  if (typeof window === "undefined") return;
  for (const hero of HEROES) {
    for (let i = 0; i < 16; i++) {
      const src = `/sprites/walk/${hero}-${i}.png`;
      walkCache.set(src, load(src));
    }
  }
  for (const face of FACES) {
    const src = `/sprites/face/${face}.png`;
    faceCache.set(src, load(src));
  }
}

export function walkFrame(hero: string, dir: number, frame: number) {
  const index = dir * 4 + (frame % 4);
  const img = walkCache.get(`/sprites/walk/${hero}-${index}.png`);
  if (!img || !img.complete || img.naturalWidth === 0) return null;
  return img;
}

export function faceImage(id: string) {
  const img = faceCache.get(`/sprites/face/${id}.png`);
  if (!img || !img.complete || img.naturalWidth === 0) return null;
  return img;
}
