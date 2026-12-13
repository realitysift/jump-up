import type { TuneStyle } from "@/game/audio";

export type HeroId = "aj" | "ortizem" | "voltrix";
export type Pronoun = "she" | "he" | "they";
export type SkillId =
  | "crossfade"
  | "eq"
  | "filter"
  | "bassswap"
  | "quickcut"
  | "longblend"
  | "filterbuild"
  | "phrase"
  | "crowdread"
  | "doubledrop";

export type Dir = 0 | 1 | 2 | 3;

export type Save = {
  version: 1;
  hero: HeroId;
  pronouns: Pronoun;
  step: number;
  flags: Record<string, boolean>;
  skills: SkillId[];
  xp: Partial<Record<SkillId, number>>;
  codex: SkillId[];
  points: number;
  songs: string[];
  crate: [string, string];
  stars: Record<string, number>;
  cleared: string[];
  lastStars: number;
  map: string;
  x: number;
  y: number;
  dir: Dir;
};

export const SKILLS: {
  id: SkillId;
  name: string;
  hint: string;
  learn: string;
  codex: string;
}[] = [
  {
    id: "crossfade",
    name: "CROSSFADE",
    hint: "Fader near the middle and hold it.",
    learn: "Bedroom decks",
    codex: "The crossfader is a blend, not a panic cut. Two full kicks at once fight. Park on the tune you are featuring and travel the middle only when the phrases agree.",
  },
  {
    id: "eq",
    name: "EQ BANDS",
    hint: "Incoming low HOT. Outgoing low CUT.",
    learn: "Kes, after the Cellar",
    codex: "Three bands. Low is kick and sub. Mid is snare and voice. High is hats and air. Boosting both lows makes mud: the speaker cannot tell the kicks apart. Cut the one that is leaving.",
  },
  {
    id: "filter",
    name: "FILTER DROP",
    hint: "Incoming filter CUT, then OPEN on the cue.",
    learn: "Mara at the shop",
    codex: "A low-pass filter hides the top of a tune. Closed, it is a muffled tease. Open it on the drop so hats and snare come back at once. That is a filter drop.",
  },
  {
    id: "bassswap",
    name: "BASS SWAP",
    hint: "Cut the leaving low, boost the arriving low, then blend.",
    learn: "Hex in Berlin",
    codex: "The drum and bass handshake. While the fader is still mostly on the old tune, cut its low and boost the new low. The room hears new bass under the old melody. Then you finish the blend. No double sub. No hole.",
  },
  {
    id: "quickcut",
    name: "QUICK CUT",
    hint: "Slam the fader to the incoming end.",
    learn: "Riot in Los Angeles",
    codex: "Slam the fader from one end to the other on the snare. Jump-up punctuation. Late, it feels like a mistake. On the hit, it feels like a shout.",
  },
  {
    id: "longblend",
    name: "LONG BLEND",
    hint: "Hold the fader in the center.",
    learn: "Sol at Driftwood",
    codex: "Hold near the center across a whole phrase. Ride the mids so vocals do not pile up. Liquid sets are built from this patience.",
  },
  {
    id: "filterbuild",
    name: "FILTER BUILD",
    hint: "Open the incoming filter across the phrase.",
    learn: "The tech at Circuit Zero",
    codex: "Start the incoming filter closed a bar early and open it so the energy arrives as a ramp, not a door. Full-open lands on the cue.",
  },
  {
    id: "phrase",
    name: "PHRASE EAR",
    hint: "Blend tighter, right on the bracket.",
    learn: "Pera in Rio",
    codex: "Tunes are built in 8 and 16 bars. The bracket is the downbeat. Blend on a random beat and the snares argue. Phrase ear means you wait for the bar line.",
  },
  {
    id: "crowdread",
    name: "CROWD READ",
    hint: "The room asks for BASS, SPACE, or ENERGY.",
    learn: "The elder at Baobab",
    codex: "Watch what the room is asking. BASS wants a swap or a hot low. SPACE wants one tune speaking. ENERGY wants a cut or a filter drop. The want line is the room talking.",
  },
  {
    id: "doubledrop",
    name: "DOUBLE DROP",
    hint: "Both filters OPEN. Fader in the middle.",
    learn: "Your rivals, before Riptide",
    codex: "Both tunes drop on the same downbeat. Filters open, fader near center, then you commit to a side. Used once, it is a peak. Used twice in a row, it is noise.",
  },
];

export const HEROES: Record<
  HeroId,
  { name: string; style: TuneStyle; blurb: string; past: string; passive: string; pronouns: Pronoun }
> = {
  aj: {
    name: "AJ",
    style: "jumpup",
    blurb: "Jump-up. Rewinds, the barrier, no apology.",
    past: "I learned jump-up on the barrier. One rewind and the room leaves the floor.",
    passive: "Quick cuts score more. Jump-up tunes pay extra.",
    pronouns: "he",
  },
  ortizem: {
    name: "ORTIZEM",
    style: "liquid",
    blurb: "Liquid. Rollers, vocals, long blends.",
    past: "Liquid is a roller I refuse to rush. I hold the blend until the vocal sits.",
    passive: "Long blends are kinder. Liquid tunes pay extra.",
    pronouns: "they",
  },
  voltrix: {
    name: "VOLTRIX",
    style: "dancefloor",
    blurb: "Dancefloor. Big rooms, big drops, no hiding.",
    past: "I play dancefloor. Hooks, rollers, and a drop the cheap seats can hear.",
    passive: "Filter drops score more. Dancefloor tunes pay extra.",
    pronouns: "they",
  },
};

export type TrackDef = {
  id: string;
  title: string;
  style: TuneStyle;
  bpm: number;
  price: number;
};

export const TRACKS: TrackDef[] = [
  { id: "rewind", title: "REWIND LINE", style: "jumpup", bpm: 174, price: 0 },
  { id: "barrier", title: "BARRIER JUMP", style: "jumpup", bpm: 174, price: 180 },
  { id: "underpass", title: "UNDERPASS STATIC", style: "jumpup", bpm: 176, price: 220 },
  { id: "reload", title: "RELOAD", style: "jumpup", bpm: 175, price: 240 },
  { id: "riptide", title: "RIPTIDE NIGHT", style: "jumpup", bpm: 176, price: 320 },
  { id: "barrier-call", title: "BARRIER CALL", style: "jumpup", bpm: 174, price: 0 },
  { id: "pull-up-again", title: "PULL UP AGAIN", style: "jumpup", bpm: 174, price: 0 },
  { id: "bedroom", title: "BEDROOM ROLLER", style: "liquid", bpm: 170, price: 0 },
  { id: "kingsland", title: "KINGSLAND RAIN", style: "liquid", bpm: 174, price: 160 },
  { id: "roller", title: "SOUTH ROLLER", style: "liquid", bpm: 172, price: 200 },
  { id: "sunset", title: "SUNSET SHELF", style: "liquid", bpm: 172, price: 240 },
  { id: "open", title: "WAVELENGTH OPEN", style: "liquid", bpm: 174, price: 0 },
  { id: "design", title: "FIRST DROP", style: "dancefloor", bpm: 174, price: 0 },
  { id: "accuracy", title: "MAIN ROOM", style: "dancefloor", bpm: 174, price: 180 },
  { id: "warehouse", title: "LAST LIGHT", style: "dancefloor", bpm: 174, price: 240 },
  { id: "grid", title: "HANDS HIGH", style: "dancefloor", bpm: 174, price: 280 },
  { id: "glass", title: "TOWER HOOK", style: "dancefloor", bpm: 174, price: 0 },
];

export function trackById(id: string) {
  return TRACKS.find((t) => t.id === id) ?? TRACKS[0];
}

export type GigDef = {
  id: string;
  name: string;
  place: string;
  blurb: string;
  spacing: number;
  script?: SkillId[];
  count: number;
  style: TuneStyle;
  needStep: number;
  /** Total skill reps required before a story room will book you. */
  needPower?: number;
  /** Seconds before the first scored cue. Lessons use a long lead. */
  lead?: number;
  coach?: string[];
};

export const GIGS: Record<string, GigDef> = {
  "practice-xf": {
    id: "practice-xf",
    name: "CROSSFADER DRILL",
    place: "BEDROOM",
    blurb: "Learn the fader slowly. Nothing is scored until the bar fills.",
    spacing: 8,
    lead: 12,
    coach: [
      "The long slider is the crossfader. Left is tune A. Right is tune B.",
      "Drag it. Hear one tune hand the room to the other. This part is not scored.",
      "A blend is the middle, not a slam. When the bar fills, park there and hold.",
    ],
    script: ["crossfade", "crossfade", "crossfade", "crossfade"],
    count: 4,
    style: "liquid",
    needStep: 0,
  },
  "practice-eq": {
    id: "practice-eq",
    name: "LOW END DRILL",
    place: "STUDIO",
    blurb: "Cut one low, boost the other. Both HOT is mud.",
    spacing: 4,
    script: ["crossfade", "eq", "eq", "crossfade", "eq"],
    count: 5,
    style: "dancefloor",
    needStep: 4,
  },
  "practice-filter": {
    id: "practice-filter",
    name: "THE DROP",
    place: "SHOP BACK",
    blurb: "Close the incoming filter, then open it as the bracket hits.",
    spacing: 4,
    script: ["filter", "crossfade", "filter", "filter"],
    count: 4,
    style: "jumpup",
    needStep: 7,
  },
  "jam-xf": {
    id: "jam-xf",
    name: "BOOTH DRILL",
    place: "DECKS",
    blurb: "Crossfader reps. Hold the middle when the bracket lands.",
    spacing: 3.6,
    script: ["crossfade", "crossfade", "crossfade", "crossfade"],
    count: 4,
    style: "liquid",
    needStep: 0,
  },
  "jam-eq": {
    id: "jam-eq",
    name: "EQ DRILL",
    place: "DECKS",
    blurb: "Cut one low, boost the other. Both hot is mud.",
    spacing: 4,
    script: ["eq", "eq", "crossfade", "eq"],
    count: 4,
    style: "dancefloor",
    needStep: 0,
  },
  "jam-filter": {
    id: "jam-filter",
    name: "FILTER DRILL",
    place: "DECKS",
    blurb: "Close the incoming filter, then open it on the cue.",
    spacing: 4,
    script: ["filter", "filter", "crossfade", "filter"],
    count: 4,
    style: "jumpup",
    needStep: 0,
  },
  "jam-free": {
    id: "jam-free",
    name: "FREE MIX",
    place: "DECKS",
    blurb: "No promoter. Run the skills you already have.",
    spacing: 3.6,
    count: 6,
    style: "liquid",
    needStep: 0,
  },
  busk: {
    id: "busk",
    name: "STREET SET",
    place: "CORNER",
    blurb: "No poster. One tune from your crate, and whoever walks past.",
    spacing: 4.4,
    lead: 3.2,
    count: 5,
    style: "liquid",
    needStep: 0,
  },
  rival: {
    id: "rival",
    name: "RIVAL SET",
    place: "THEIR CORNER",
    blurb: "They picked the corner. Play cleaner than they expect.",
    spacing: 4.2,
    lead: 2.6,
    count: 6,
    style: "jumpup",
    needStep: 0,
  },
  cellar: {
    id: "cellar",
    name: "THE CELLAR",
    place: "LONDON",
    blurb: "A builds in the room. B is already climbing under it. Cross on the drop.",
    spacing: 12,
    lead: 28,
    coach: [
      "Barrier Call is on A. Pull Up Again is building on B. Stay on A.",
      "The middle is both drops at once. That is the clash.",
      "When the drop hits, take the fader all the way to B.",
    ],
    script: ["crossfade"],
    count: 1,
    style: "liquid",
    needStep: 3,
  },
  lockin: {
    id: "lockin",
    name: "LOCK-IN",
    place: "LONDON",
    blurb: "Door locked. The hook still has to clear the ceiling.",
    spacing: 3.6,
    count: 8,
    style: "dancefloor",
    needStep: 6,
  },
  dalston: {
    id: "dalston",
    name: "DALSTON BASEMENT",
    place: "LONDON",
    blurb: "Sweat, concrete, and a crowd that knows the drop.",
    spacing: 3.5,
    count: 8,
    style: "jumpup",
    needStep: 9,
  },
  nowland: {
    id: "nowland",
    name: "NOWLAND",
    place: "KENT",
    blurb: "A muddy field with a mainstage ego. Reps are watching.",
    spacing: 3.4,
    count: 9,
    style: "jumpup",
    needStep: 10,
  },
  bunker: {
    id: "bunker",
    name: "BUNKER 88",
    place: "BERLIN",
    blurb: "Berlin main room. They want the drop, not a lecture.",
    spacing: 3.3,
    count: 9,
    style: "dancefloor",
    needStep: 12,
  },
  hangar: {
    id: "hangar",
    name: "THE HANGAR",
    place: "LOS ANGELES",
    blurb: "Underdog room. They will shout if you let them.",
    spacing: 3.3,
    count: 9,
    style: "jumpup",
    needStep: 13,
  },
  selva: {
    id: "selva",
    name: "SELVA FEST",
    place: "RIO",
    blurb: "Carnival chaos. Joy is the metric.",
    spacing: 3.3,
    count: 9,
    style: "carnival",
    needStep: 14,
  },
  circuit: {
    id: "circuit",
    name: "CIRCUIT ZERO",
    place: "TOKYO",
    blurb: "They know every hook. A lazy drop dies in the quiet.",
    spacing: 3.2,
    count: 10,
    style: "dancefloor",
    needStep: 15,
  },
  driftwood: {
    id: "driftwood",
    name: "DRIFTWOOD",
    place: "AUSTRALIA",
    blurb: "Sunset to sunrise. A warm room after the cold one.",
    spacing: 3.4,
    count: 8,
    style: "liquid",
    needStep: 16,
  },
  baobab: {
    id: "baobab",
    name: "BAOBAB SESSIONS",
    place: "CAPE TOWN",
    blurb: "Community night. The kick shares space with live drums.",
    spacing: 3.4,
    count: 9,
    style: "percussion",
    needStep: 17,
  },
  riptide: {
    id: "riptide",
    name: "RIPTIDE",
    place: "MIAMI",
    blurb: "Beachfront peak. Meridian makes the offer mid-roar.",
    spacing: 3.1,
    count: 11,
    style: "jumpup",
    needStep: 18,
  },
  glasshall: {
    id: "glasshall",
    name: "MERIDIAN HALL",
    place: "THE TOWER",
    blurb: "The meters move. The hook was bought, not earned.",
    spacing: 3.2,
    count: 8,
    style: "dancefloor",
    needStep: 20,
  },
  ibiza: {
    id: "ibiza",
    name: "ES VEDRA",
    place: "IBIZA",
    blurb: "Open sky. Promoters asked you, not the other way.",
    spacing: 3.2,
    count: 8,
    style: "liquid",
    needStep: 21,
  },
  orb: {
    id: "orb",
    name: "THE ORB",
    place: "LAS VEGAS",
    blurb: "A sphere full of strangers who learned your name.",
    spacing: 3.1,
    count: 9,
    style: "jumpup",
    needStep: 21,
  },
  harbor: {
    id: "harbor",
    name: "HARBOR CROWN",
    place: "LONDON",
    blurb: "Home, but the poster has your own label on it.",
    spacing: 3.2,
    count: 8,
    style: "liquid",
    needStep: 21,
  },
  roots: {
    id: "roots",
    name: "BAOBAB ARENA",
    place: "CAPE TOWN",
    blurb: "The biggest version of the smallest room that mattered.",
    spacing: 3.2,
    count: 8,
    style: "percussion",
    needStep: 21,
  },
};

export const ARENAS = ["ibiza", "orb", "harbor", "roots"];

export type PalName =
  | "london"
  | "bedroom"
  | "nowland"
  | "berlin"
  | "la"
  | "rio"
  | "tokyo"
  | "aus"
  | "africa"
  | "miami"
  | "tower"
  | "loft";

export type Palette = {
  grass: string;
  grass2: string;
  path: string;
  path2: string;
  wall: string;
  wallDark: string;
  door: string;
  tree: string;
  leaf: string;
  water: string;
  sand: string;
  floor: string;
  accent: string;
};

export const PALS: Record<PalName, Palette> = {
  london: { grass: "#3f7a32", grass2: "#2f5c26", path: "#c2ad84", path2: "#a89068", wall: "#8a4a3a", wallDark: "#4e2a22", door: "#e0c15a", tree: "#3a2418", leaf: "#1f4d28", water: "#3c6ea8", sand: "#d8c48a", floor: "#8a623c", accent: "#d24a3a" },
  bedroom: { grass: "#6b4630", grass2: "#5a3a28", path: "#8d6244", path2: "#704c34", wall: "#4a342c", wallDark: "#2c1e1a", door: "#d7a441", tree: "#3a2418", leaf: "#245c32", water: "#6e8ea8", sand: "#c8b48a", floor: "#a87248", accent: "#e8d44d" },
  nowland: { grass: "#6a8a32", grass2: "#4e6a24", path: "#8a7048", path2: "#6e5838", wall: "#6a5038", wallDark: "#3e2e20", door: "#f0d060", tree: "#3a2814", leaf: "#2a5a22", water: "#4a78a0", sand: "#c8b070", floor: "#8a6840", accent: "#e07030" },
  berlin: { grass: "#2c343c", grass2: "#22282e", path: "#6a7078", path2: "#50565e", wall: "#3a4550", wallDark: "#1e262e", door: "#d0d4d8", tree: "#1a1e22", leaf: "#2a3a32", water: "#1a3048", sand: "#808890", floor: "#4a4038", accent: "#7ec8ff" },
  la: { grass: "#b08948", grass2: "#8c6a34", path: "#d8c8a0", path2: "#b8a888", wall: "#c46a4a", wallDark: "#6a3428", door: "#f0e0a0", tree: "#5a3a28", leaf: "#3a6a30", water: "#3aa0c8", sand: "#ead8a8", floor: "#c89868", accent: "#ff8844" },
  rio: { grass: "#1f8a48", grass2: "#146834", path: "#e0c878", path2: "#c0a45c", wall: "#d24a3a", wallDark: "#6a241c", door: "#ffe070", tree: "#3a2414", leaf: "#0e5a28", water: "#1a88c0", sand: "#f0d898", floor: "#c87840", accent: "#ffd23a" },
  tokyo: { grass: "#1a1c28", grass2: "#12141c", path: "#2a3148", path2: "#222838", wall: "#243044", wallDark: "#121820", door: "#ff4f8b", tree: "#101018", leaf: "#163028", water: "#143050", sand: "#303848", floor: "#2a2830", accent: "#3de0ff" },
  aus: { grass: "#d08848", grass2: "#a86830", path: "#f0d0a0", path2: "#d0b088", wall: "#c06048", wallDark: "#6a3028", door: "#fff0c0", tree: "#5a3820", leaf: "#3a7030", water: "#3aa8c8", sand: "#f2d8a8", floor: "#e0a060", accent: "#ffb020" },
  africa: { grass: "#c47838", grass2: "#8a5428", path: "#e0b878", path2: "#c09858", wall: "#a05030", wallDark: "#5a2c18", door: "#f0d080", tree: "#4a3018", leaf: "#2f6a28", water: "#2a88a0", sand: "#e8c888", floor: "#c08048", accent: "#e05030" },
  miami: { grass: "#1a6a78", grass2: "#124e5c", path: "#f0e0c0", path2: "#d0c0a0", wall: "#ff5a8a", wallDark: "#802848", door: "#fff4c8", tree: "#204048", leaf: "#1a6050", water: "#1aa0c8", sand: "#f4e2b8", floor: "#e0b070", accent: "#7af0e0" },
  tower: { grass: "#d8d4e0", grass2: "#b8b4c4", path: "#ece8f2", path2: "#d0ccda", wall: "#8a8498", wallDark: "#4a4658", door: "#f4f0ff", tree: "#404048", leaf: "#686878", water: "#a8b0c8", sand: "#e0dce8", floor: "#c8c4d4", accent: "#c8a24a" },
  loft: { grass: "#6a4030", grass2: "#4e2e22", path: "#c89870", path2: "#a87858", wall: "#7a4038", wallDark: "#40201c", door: "#f0c14a", tree: "#3a241c", leaf: "#2a5830", water: "#406888", sand: "#e0c8a0", floor: "#c08058", accent: "#3ec8a0" },
};

export type NpcDef = { who: string; x: number; y: number };
export type WarpDef = { x: number; y: number; to: string; tx: number; ty: number };
export type VenueDef = { x: number; y: number; gig: string };
export type DeckDef = { x: number; y: number };

export type GameMap = {
  id: string;
  name: string;
  pal: PalName;
  tiles: string[];
  warps: WarpDef[];
  venues: VenueDef[];
  npcs: NpcDef[];
  /** Street corners where you can busk. */
  spots: { x: number; y: number }[];
  deck: DeckDef;
  night?: boolean;
};

const SOLID = new Set(["#", "T", "F", "B", "c", "n", "K"]);

export function inBounds(map: GameMap, x: number, y: number) {
  return y >= 0 && y < map.tiles.length && x >= 0 && x < map.tiles[0].length;
}

export function tileAt(map: GameMap, x: number, y: number) {
  if (!inBounds(map, x, y)) return "#";
  return map.tiles[y][x];
}

export function isSolid(map: GameMap, x: number, y: number) {
  return SOLID.has(tileAt(map, x, y));
}

function blank(w: number, h: number, fill = ".") {
  return Array.from({ length: h }, () => Array.from({ length: w }, () => fill));
}

function building(g: string[][], x: number, y: number, w: number, h: number, doorX: number) {
  for (let yy = 0; yy < h; yy++) {
    for (let xx = 0; xx < w; xx++) g[y + yy][x + xx] = "#";
  }
  g[y + h - 1][doorX] = "D";
}

function hpath(g: string[][], y: number, x0: number, x1: number) {
  for (let x = x0; x <= x1; x++) if (g[y][x] === "." || g[y][x] === ",") g[y][x] = "=";
}

function vpath(g: string[][], x: number, y0: number, y1: number) {
  for (let y = y0; y <= y1; y++) if (g[y][x] === "." || g[y][x] === ",") g[y][x] = "=";
}

function paint(g: string[][], ch: string, cells: [number, number][]) {
  for (const [x, y] of cells) if (g[y][x] === ".") g[y][x] = ch;
}

function border(g: string[][], ch = "T") {
  const h = g.length;
  const w = g[0].length;
  for (let x = 0; x < w; x++) {
    g[0][x] = ch;
    g[h - 1][x] = ch;
  }
  for (let y = 0; y < h; y++) {
    g[y][0] = ch;
    g[y][w - 1] = ch;
  }
}

function toTiles(g: string[][]) {
  return g.map((r) => r.join(""));
}

function londonMap(): GameMap {
  const g = blank(20, 20);
  border(g);
  building(g, 2, 1, 6, 4, 4);
  building(g, 12, 1, 6, 4, 15);
  building(g, 2, 7, 6, 4, 4);
  building(g, 12, 7, 6, 4, 15);
  building(g, 2, 13, 6, 4, 4);
  building(g, 12, 13, 6, 4, 15);
  hpath(g, 5, 1, 18);
  hpath(g, 11, 1, 18);
  hpath(g, 17, 1, 18);
  vpath(g, 9, 5, 17);
  vpath(g, 10, 5, 17);
  paint(g, ",", [
    [1, 6],
    [11, 6],
    [18, 6],
    [1, 12],
    [8, 12],
    [18, 12],
  ]);
  g[6][8] = "K";
  return {
    id: "london",
    name: "EAST LONDON",
    pal: "london",
    tiles: toTiles(g),
    warps: [{ x: 4, y: 4, to: "bedroom", tx: 5, ty: 6 }],
    venues: [
      { x: 4, y: 10, gig: "cellar" },
      { x: 15, y: 10, gig: "lockin" },
      { x: 4, y: 16, gig: "dalston" },
    ],
    npcs: [
      { who: "nia", x: 15, y: 6 },
      { who: "kes", x: 11, y: 8 },
      { who: "mara", x: 15, y: 18 },
      { who: "coach", x: 8, y: 16 },
      { who: "station", x: 12, y: 18 },
    ],
    spots: [],
    deck: { x: 8, y: 6 },
  };
}

function bedroomMap(): GameMap {
  const g = blank(11, 9, "w");
  for (let x = 0; x < 11; x++) {
    g[0][x] = "#";
    g[8][x] = "#";
  }
  for (let y = 0; y < 9; y++) {
    g[y][0] = "#";
    g[y][10] = "#";
  }
  g[2][2] = "c";
  g[2][3] = "c";
  g[4][5] = "B";
  g[7][5] = "D";
  g[3][8] = "n";
  return {
    id: "bedroom",
    name: "YOUR ROOM",
    pal: "bedroom",
    tiles: toTiles(g),
    warps: [{ x: 5, y: 7, to: "london", tx: 4, ty: 5 }],
    venues: [],
    npcs: [],
    spots: [],
    deck: { x: 5, y: 4 },
  };
}

function festival(id: string, name: string, pal: PalName, gig: string, npcs: NpcDef[], accent: string): GameMap {
  const g = blank(18, 14);
  border(g, pal === "tokyo" ? "n" : "T");
  building(g, 5, 1, 8, 4, 8);
  hpath(g, 6, 2, 15);
  hpath(g, 10, 2, 15);
  vpath(g, 8, 5, 12);
  vpath(g, 9, 5, 12);
  g[12][8] = "D";
  g[12][9] = "=";
  for (let x = 2; x < 16; x++) if (g[8][x] === ".") g[8][x] = accent;
  g[8][3] = "K";
  return {
    id,
    name,
    pal,
    tiles: toTiles(g),
    warps: [{ x: 8, y: 12, to: "london", tx: 8, ty: 16 }],
    venues: [{ x: 8, y: 4, gig }],
    npcs,
    spots: [],
    deck: { x: 3, y: 8 },
    night: pal === "tokyo" || pal === "miami" || pal === "berlin",
  };
}

function city(id: string, name: string, pal: PalName, gig: string, mark: string, npcs: NpcDef[]): GameMap {
  const g = blank(18, 13);
  border(g, pal === "tokyo" ? "#" : "T");
  building(g, 4, 1, 8, 4, 7);
  hpath(g, 6, 1, 16);
  vpath(g, 8, 6, 11);
  vpath(g, 9, 6, 11);
  g[11][8] = "D";
  for (let i = 0; i < 4; i++) {
    const x = 12 + (i % 2);
    const y = 3 + Math.floor(i / 2);
    if (g[y][x] === ".") g[y][x] = mark;
  }
  g[8][3] = "K";
  return {
    id,
    name,
    pal,
    tiles: toTiles(g),
    warps: [{ x: 8, y: 11, to: "london", tx: 11, ty: 16 }],
    venues: [{ x: 7, y: 4, gig }],
    npcs,
    spots: [],
    deck: { x: 3, y: 8 },
    night: pal === "tokyo" || pal === "berlin" || pal === "miami",
  };
}

export const MAPS: Record<string, GameMap> = {
  bedroom: bedroomMap(),
  london: londonMap(),
  nowland: festival("nowland", "NOWLAND", "nowland", "nowland", [
    { who: "sable", x: 12, y: 7 },
    { who: "rival-a", x: 5, y: 7 },
    { who: "rival-b", x: 6, y: 8 },
  ], ","),
  berlin: city("berlin", "BERLIN", "berlin", "bunker", "n", [
    { who: "hex", x: 5, y: 7 },
    { who: "rival-a", x: 11, y: 7 },
  ]),
  la: city("la", "LOS ANGELES", "la", "hangar", "s", [
    { who: "riot", x: 5, y: 7 },
    { who: "rival-a", x: 11, y: 7 },
  ]),
  rio: city("rio", "RIO", "rio", "selva", ",", [
    { who: "pera", x: 5, y: 7 },
    { who: "rival-b", x: 11, y: 7 },
  ]),
  tokyo: city("tokyo", "TOKYO", "tokyo", "circuit", "n", [
    { who: "tech", x: 5, y: 7 },
    { who: "rival-a", x: 11, y: 7 },
  ]),
  aus: city("aus", "DRIFTWOOD COAST", "aus", "driftwood", "s", [
    { who: "sol", x: 5, y: 7 },
    { who: "rival-b", x: 11, y: 7 },
  ]),
  africa: city("africa", "CAPE TOWN", "africa", "baobab", ",", [
    { who: "elder", x: 5, y: 7 },
    { who: "rival-a", x: 11, y: 7 },
  ]),
  miami: city("miami", "MIAMI", "miami", "riptide", "s", [
    { who: "sable", x: 5, y: 7 },
    { who: "rival-a", x: 11, y: 6 },
    { who: "rival-b", x: 12, y: 8 },
  ]),
  tower: {
    ...city("tower", "MERIDIAN TOWER", "tower", "glasshall", "n", [{ who: "sable", x: 5, y: 7 }]),
    warps: [{ x: 8, y: 11, to: "london", tx: 9, ty: 6 }],
  },
  loft: {
    ...city("loft", "WAVELENGTH LOFT", "loft", "harbor", ",", [
      { who: "rook", x: 5, y: 7 },
      { who: "booker", x: 11, y: 7 },
    ]),
    venues: [],
    warps: [{ x: 8, y: 11, to: "london", tx: 9, ty: 6 }],
  },
};

function seedLife(map: GameMap) {
  if (map.id === "bedroom") return;
  const taken = new Set<string>();
  const reserve = (x: number, y: number) => {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) taken.add(`${x + dx},${y + dy}`);
    }
  };
  for (const n of map.npcs) taken.add(`${n.x},${n.y}`);
  for (const v of map.venues) reserve(v.x, v.y);
  for (const w of map.warps) reserve(w.x, w.y);
  taken.add(`${map.deck.x},${map.deck.y}`);
  taken.add(`${map.deck.x},${map.deck.y + 1}`);
  const open: [number, number][] = [];
  for (let y = 1; y < map.tiles.length - 1; y++) {
    for (let x = 1; x < map.tiles[0].length - 1; x++) {
      const ch = map.tiles[y][x];
      if (ch !== "=" && ch !== "." && ch !== ",") continue;
      if (taken.has(`${x},${y}`)) continue;
      open.push([x, y]);
    }
  }
  let rand = 2166136261;
  for (let i = 0; i < map.id.length; i++) rand = Math.imul(rand ^ map.id.charCodeAt(i), 16777619);
  const next = () => {
    rand = (Math.imul(rand, 1664525) + 1013904223) >>> 0;
    return rand;
  };
  const take = (onPath: boolean) => {
    const paths = open.filter(([x, y]) => map.tiles[y][x] === "=");
    const beside = open.filter(([x, y]) => map.tiles[y][x] !== "=");
    const src = onPath ? (paths.length ? paths : open) : beside.length ? beside : open;
    if (!src.length) return null;
    const cell = src[next() % src.length];
    for (let i = open.length - 1; i >= 0; i--) {
      const [x, y] = open[i];
      if (Math.abs(x - cell[0]) + Math.abs(y - cell[1]) < 2) open.splice(i, 1);
    }
    return cell;
  };
  for (let i = 0; i < 2; i++) {
    const cell = take(true);
    if (cell) map.spots.push({ x: cell[0], y: cell[1] });
  }
  const locals = map.id === "london" ? 8 : 5;
  for (let i = 0; i < locals; i++) {
    const cell = take(false);
    if (!cell) break;
    map.npcs.push({ who: `local:${map.id}:${i}`, x: cell[0], y: cell[1] });
  }
  if (!map.npcs.some((n) => n.who === "rival-a")) {
    const cell = take(false);
    if (cell) map.npcs.push({ who: "rival-a", x: cell[0], y: cell[1] });
  }
  if (!map.npcs.some((n) => n.who === "rival-b")) {
    const cell = take(false);
    if (cell) map.npcs.push({ who: "rival-b", x: cell[0], y: cell[1] });
  }
}

let seeded = false;

export function validateMaps() {
  if (!seeded) {
    for (const map of Object.values(MAPS)) seedLife(map);
    seeded = true;
  }
  for (const map of Object.values(MAPS)) {
    const w = map.tiles[0].length;
    for (const row of map.tiles) {
      if (row.length !== w) throw new Error(`${map.id} ragged row`);
    }
    for (const n of map.npcs) {
      if (isSolid(map, n.x, n.y)) throw new Error(`${map.id} npc ${n.who} on solid ${n.x},${n.y}`);
    }
    for (const v of [...map.venues, ...map.warps]) {
      if (tileAt(map, v.x, v.y) !== "D") throw new Error(`${map.id} door missing ${v.x},${v.y} got ${tileAt(map, v.x, v.y)}`);
    }
    for (const spot of map.spots) {
      if (isSolid(map, spot.x, spot.y)) throw new Error(`${map.id} busk on solid ${spot.x},${spot.y}`);
    }
    const booth = tileAt(map, map.deck.x, map.deck.y);
    if (booth !== "K" && booth !== "B") throw new Error(`${map.id} deck missing ${map.deck.x},${map.deck.y} got ${booth}`);
    if (isSolid(map, map.deck.x, map.deck.y + 1)) {
      throw new Error(`${map.id} no room in front of the decks`);
    }
  }
}

export function rankOf(xp: number) {
  if (xp >= 8) return 3;
  if (xp >= 3) return 2;
  return 1;
}

export function powerOf(save: Save) {
  return Object.values(save.xp).reduce((sum, n) => sum + (n ?? 0), 0);
}

const ROOM_POWER: Record<string, number> = {
  lockin: 10,
  dalston: 18,
  nowland: 28,
  bunker: 38,
  hangar: 48,
  selva: 58,
  circuit: 68,
  driftwood: 76,
  baobab: 84,
  riptide: 94,
  glasshall: 100,
  ibiza: 100,
  orb: 100,
  harbor: 100,
};

export function needPower(id: string) {
  return ROOM_POWER[id] ?? 0;
}

/** Next tune in this DJ's own drum-and-bass style. */
export function nextTune(save: Save) {
  const style = HEROES[save.hero].style;
  return TRACKS.find((t) => t.style === style && t.price > 0 && !save.songs.includes(t.id)) ?? null;
}

export function tracksFor(hero: HeroId) {
  return TRACKS.filter((t) => t.style === HEROES[hero].style && !t.id.startsWith("barrier-call") && t.id !== "pull-up-again");
}

export function starterPair(hero: HeroId): [string, string] {
  const list = tracksFor(hero);
  return [list[0].id, list[1].id];
}

/** Two different tunes of the player's style, oldest of the pair into A and the newest into B. */
export function levelDecks(save: Save): [TrackDef, TrackDef] {
  const mine = save.songs.map(trackById).filter((t) => t.style === HEROES[save.hero].style);
  const list = mine.length ? mine : tracksFor(save.hero);
  const newest = list[list.length - 1];
  const older = list.length > 1 ? list[list.length - 2] : list[0];
  return [older, newest];
}

export function leagueOf(save: Save) {
  const vals = Object.values(save.stars);
  const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  if (avg >= 2.85) return { name: "LEGENDARY", led: "#f0f0ff" };
  if (avg >= 2.45) return { name: "PLATINUM", led: "#d0fff8" };
  if (avg >= 1.95) return { name: "GOLD", led: "#e8d44d" };
  if (avg >= 1.45) return { name: "SILVER", led: "#d8d8e0" };
  return { name: "BRONZE", led: "#d08a4a" };
}

export function otherHeroes(hero: HeroId): [HeroId, HeroId] {
  const all: HeroId[] = ["aj", "ortizem", "voltrix"];
  return all.filter((h) => h !== hero) as [HeroId, HeroId];
}

export function subj(p: Pronoun, cap = false) {
  const w = p === "she" ? "she" : p === "he" ? "he" : "they";
  return cap ? w.slice(0, 1).toUpperCase() + w.slice(1) : w;
}
export function obj(p: Pronoun) {
  return p === "she" ? "her" : p === "he" ? "him" : "them";
}
export function poss(p: Pronoun) {
  return p === "she" ? "her" : p === "he" ? "his" : "their";
}
export function verbIs(p: Pronoun) {
  return p === "they" ? "are" : "is";
}

export function objective(save: Save) {
  switch (save.step) {
    case 0:
      return "LOAD THE LEVEL ON YOUR LAPTOP";
    case 2:
      return "FIND NIA. TALK TO THE STREET.";
    case 3:
      return "TAP PLAY THE CELLAR";
    case 4:
      return "TALK TO KES AT THE PATH";
    case 6:
      return "PLAY THE LOCK-IN";
    case 7:
      return "SEE MARA AT THE SHOP";
    case 9:
      return "PLAY DALSTON BASEMENT";
    case 10:
      return "COACH EAST TO NOWLAND";
    case 12:
      return "STATION OPENS: BERLIN";
    case 13:
      return "NEXT CITY: LOS ANGELES";
    case 14:
      return "NEXT CITY: RIO";
    case 15:
      return "NEXT CITY: TOKYO";
    case 16:
      return "NEXT CITY: DRIFTWOOD";
    case 17:
      return "NEXT CITY: CAPE TOWN";
    case 18:
      return "RIPTIDE IS WAITING";
    case 19:
      return "CHOOSE BACKSTAGE";
    case 20:
      return "MERIDIAN HALL";
    case 21:
      return "BOOK THE ARENAS";
    default:
      return save.flags.signed ? "YOU SIGNED. ROOMS FEEL THIN." : "THE SCENE IS YOURS.";
  }
}

export function heroGift(hero: HeroId) {
  if (hero === "aj") return "underpass";
  if (hero === "ortizem") return "roller";
  return "warehouse";
}

export const REGION_GIFTS: Record<string, string> = {
  berlin: "warehouse",
  rio: "rua",
  tokyo: "grid",
  aus: "sunset",
  africa: "pulse",
  miami: "riptide",
};

export type TravelStop = { id: string; label: string; map: string; need: (s: Save) => boolean };

export const TRAVEL: TravelStop[] = [
  { id: "berlin", label: "BERLIN", map: "berlin", need: (s) => s.step >= 12 },
  { id: "la", label: "LOS ANGELES", map: "la", need: (s) => s.cleared.includes("bunker") },
  { id: "rio", label: "RIO", map: "rio", need: (s) => s.cleared.includes("hangar") },
  { id: "tokyo", label: "TOKYO", map: "tokyo", need: (s) => s.cleared.includes("selva") },
  { id: "aus", label: "DRIFTWOOD", map: "aus", need: (s) => s.cleared.includes("circuit") },
  { id: "africa", label: "CAPE TOWN", map: "africa", need: (s) => s.cleared.includes("driftwood") },
  { id: "miami", label: "MIAMI", map: "miami", need: (s) => s.cleared.includes("baobab") || s.step >= 18 },
  { id: "tower", label: "MERIDIAN", map: "tower", need: (s) => !!s.flags.signed },
  { id: "loft", label: "WAVELENGTH", map: "loft", need: (s) => !!s.flags.wave },
];

export function freshSave(hero: HeroId, pronouns: Pronoun): Save {
  const pair = starterPair(hero);
  return {
    version: 1,
    hero,
    pronouns,
    step: 0,
    flags: {},
    skills: [],
    xp: {},
    codex: [],
    points: 0,
    songs: [...pair],
    crate: pair,
    stars: {},
    cleared: [],
    lastStars: 0,
    map: "bedroom",
    x: 5,
    y: 5,
    dir: 3,
  };
}

export const SAVE_KEY = "jumpup-save-v1";

export function loadSave(): Save | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<Save>;
    if (data.version !== 1 || !data.hero) return null;
    const fresh = freshSave(data.hero, data.pronouns === "she" || data.pronouns === "he" ? data.pronouns : "they");
    return {
      ...fresh,
      ...data,
      version: 1,
      flags: data.flags ?? {},
      skills: data.skills ?? [],
      xp: data.xp ?? {},
      codex: data.codex ?? [],
      songs: data.songs?.length ? data.songs : fresh.songs,
      crate: data.crate?.length === 2 ? data.crate : fresh.crate,
      stars: data.stars ?? {},
      cleared: data.cleared ?? [],
      map: data.map && MAPS[data.map] ? data.map : "bedroom",
      x: Number.isFinite(data.x) ? (data.x as number) : fresh.x,
      y: Number.isFinite(data.y) ? (data.y as number) : fresh.y,
    };
  } catch {
    return null;
  }
}

export function writeSave(save: Save) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    /* private mode */
  }
}
