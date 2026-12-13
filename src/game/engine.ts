import { MixerAudio, type TuneStyle } from "@/game/audio";
import {
  ARENAS,
  GIGS,
  levelDecks,
  HEROES,
  MAPS,
  PALS,
  REGION_GIFTS,
  SKILLS,
  TRAVEL,
  TRACKS,
  freshSave,
  heroGift,
  inBounds,
  isSolid,
  leagueOf,
  loadSave,
  needPower,
  nextTune,
  objective,
  otherHeroes,
  powerOf,
  rankOf,
  tileAt,
  trackById,
  validateMaps,
  writeSave,
  type Dir,
  type GameMap,
  type HeroId,
  type PalName,
  type Palette,
  type Pronoun,
  type Save,
  type SkillId,
} from "@/game/content";
import { afterGig, attention, cellarBrief, opening, talkTo, type Dialog, type Effect } from "@/game/story";
import { faceImage, walkFrame } from "@/game/sprites";

const GW = 160;
const GH = 144;
const TILE = 16;
const DX = [0, -1, 1, 0];
const DY = [1, 0, 0, -1];

const GLYPH: Record<string, number[]> = {
  " ": [0, 0, 0, 0, 0, 0, 0],
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [14, 17, 16, 16, 16, 17, 14],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 14],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [31, 4, 4, 4, 4, 4, 31],
  J: [31, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 21, 19, 17, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [14, 17, 16, 14, 1, 17, 14],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  "0": [14, 17, 19, 21, 25, 17, 14],
  "1": [4, 12, 4, 4, 4, 4, 14],
  "2": [14, 17, 1, 6, 8, 16, 31],
  "3": [14, 17, 1, 6, 1, 17, 14],
  "4": [2, 6, 10, 18, 31, 2, 2],
  "5": [31, 16, 30, 1, 1, 17, 14],
  "6": [6, 8, 16, 30, 17, 17, 14],
  "7": [31, 1, 2, 4, 8, 8, 8],
  "8": [14, 17, 17, 14, 17, 17, 14],
  "9": [14, 17, 17, 15, 1, 2, 12],
  ".": [0, 0, 0, 0, 0, 4, 4],
  ",": [0, 0, 0, 0, 4, 4, 8],
  "!": [4, 4, 4, 4, 4, 0, 4],
  "?": [14, 17, 1, 2, 4, 0, 4],
  "'": [4, 4, 8, 0, 0, 0, 0],
  "-": [0, 0, 0, 14, 0, 0, 0],
  ":": [0, 0, 4, 0, 4, 0, 0],
  "+": [0, 4, 4, 14, 4, 4, 0],
  "/": [1, 2, 4, 4, 4, 8, 16],
  "*": [0, 21, 14, 31, 14, 21, 0],
};

export type Pad = {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  a: boolean;
  b: boolean;
  start: boolean;
  /** Joystick, -1 to 1. Zero when the stick is released. */
  nx: number;
  ny: number;
  /** Absolute crossfader while the slider is held. */
  xf: number | null;
  bands: { deck: 0 | 1; index: number }[];
};

export type Chrome = "pad" | "mixer";

type Mode =
  | "title"
  | "file"
  | "confirm"
  | "hero"
  | "voice"
  | "world"
  | "talk"
  | "menu"
  | "shop"
  | "crate"
  | "travel"
  | "arenas"
  | "pick"
  | "skills"
  | "codex"
  | "status"
  | "prep"
  | "gig"
  | "pause"
  | "result"
  | "credits";

type Cue = {
  t: number;
  type: SkillId;
  incoming: "A" | "B";
  judged: boolean;
  grade: number;
};

type Sample = {
  t: number;
  xf: number;
  low: [number, number];
  filt: [number, number];
};

type GigRun = {
  id: string;
  t: number;
  cues: Cue[];
  xf: number;
  eq: [[number, number, number], [number, number, number]];
  filt: [number, number];
  score: number;
  combo: number;
  best: number;
  crowd: number;
  popup: string;
  popupT: number;
  samples: Sample[];
  xp: Partial<Record<SkillId, number>>;
  mudT: number;
  first: boolean;
  scoredBar: number;
  bars: number;
  barsHit: number;
  touched: boolean;
  bpm: number;
};

const INK = "#1a1612";
const PAPER = "#efe8dc";
const PAPER2 = "#c9bfb0";
const DARK = "#1a1612";

function parseColor(c: string): [number, number, number] {
  if (c.startsWith("#")) {
    const n = Number.parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = c.match(/\d+/g);
  if (!m) return [0, 0, 0];
  return [Number(m[0]), Number(m[1]), Number(m[2])];
}

function mixHex(a: string, b: string, t: number) {
  const [ar, ag, ab] = parseColor(a);
  const [br, bg, bb] = parseColor(b);
  const ch = (av: number, bv: number) => Math.round(av + (bv - av) * t);
  return `rgb(${ch(ar, br)},${ch(ag, bg)},${ch(ab, bb)})`;
}

function shadeHex(hex: string, amt: number) {
  return mixHex(hex, amt >= 0 ? "#ffffff" : "#000000", Math.min(0.5, Math.abs(amt)));
}

function wrap(text: string, cols: number) {
  const words = text.toUpperCase().split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const next = cur ? `${cur} ${word}` : word;
    if (next.length > cols && cur) {
      lines.push(cur);
      cur = word;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [""];
}

function drawText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string) {
  ctx.fillStyle = color;
  const s = text.toUpperCase();
  for (let i = 0; i < s.length; i++) {
    const glyph = GLYPH[s[i]] ?? GLYPH[" "];
    for (let row = 0; row < 7; row++) {
      const bits = glyph[row] ?? 0;
      for (let col = 0; col < 5; col++) {
        if (bits & (16 >> col)) ctx.fillRect(x + i * 6 + col, y + row, 1, 1);
      }
    }
  }
}

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = DARK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PAPER;
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  ctx.fillStyle = PAPER2;
  ctx.fillRect(x + 2, y + 2, w - 4, 2);
}

function skillName(id: SkillId) {
  return SKILLS.find((s) => s.id === id)?.name ?? id.toUpperCase();
}

function wantOf(type: SkillId): "BASS" | "SPACE" | "ENERGY" {
  if (type === "eq" || type === "bassswap") return "BASS";
  if (type === "crossfade" || type === "longblend" || type === "phrase") return "SPACE";
  return "ENERGY";
}

function moveHint(type: SkillId, incoming: "A" | "B") {
  const inc: 0 | 1 = incoming === "B" ? 1 : 0;
  const out: 0 | 1 = inc === 1 ? 0 : 1;
  if (type === "quickcut") return { xf: inc ? ("slam-b" as const) : ("slam-a" as const), marks: [] };
  if (type === "eq") return { xf: null, marks: [{ deck: inc, band: 0, stop: 2 }, { deck: out, band: 0, stop: 0 }] };
  if (type === "bassswap") return { xf: "blend" as const, marks: [{ deck: inc, band: 0, stop: 2 }, { deck: out, band: 0, stop: 0 }] };
  if (type === "filter" || type === "filterbuild") return { xf: null, marks: [{ deck: inc, band: 3, stop: 2, sweep: true }] };
  if (type === "doubledrop") return { xf: "blend" as const, marks: [{ deck: 0 as const, band: 3, stop: 2 }, { deck: 1 as const, band: 3, stop: 2 }] };
  return { xf: "blend" as const, marks: [] };
}

type DevJump = {
  id: string;
  label: string;
  step: number;
  map: string;
  x: number;
  y: number;
  skills: SkillId[];
  songs: string[];
  flags: string[];
  cleared: string[];
};

const DEV_JUMPS: DevJump[] = [
  { id: "room", label: "BEDROOM", step: 0, map: "bedroom", x: 5, y: 5, skills: [], songs: [], flags: [], cleared: [] },
  { id: "street", label: "FIND NIA", step: 2, map: "london", x: 10, y: 6, skills: ["crossfade"], songs: [], flags: ["outdoors"], cleared: ["practice-xf"] },
  { id: "cellar", label: "THE CELLAR", step: 3, map: "london", x: 5, y: 10, skills: ["crossfade"], songs: [], flags: ["outdoors"], cleared: ["practice-xf"] },
  { id: "kes", label: "MEET KES", step: 4, map: "london", x: 10, y: 9, skills: ["crossfade"], songs: [], flags: ["outdoors"], cleared: ["practice-xf", "cellar"] },
  { id: "lockin", label: "LOCK-IN", step: 6, map: "london", x: 14, y: 10, skills: ["crossfade", "eq"], songs: [], flags: ["outdoors"], cleared: ["practice-xf", "cellar", "practice-eq"] },
  { id: "mara", label: "MARA'S FILTER", step: 7, map: "london", x: 14, y: 16, skills: ["crossfade", "eq"], songs: [], flags: ["outdoors"], cleared: ["practice-xf", "cellar", "practice-eq", "lockin"] },
  { id: "dalston", label: "DALSTON", step: 9, map: "london", x: 5, y: 16, skills: ["crossfade", "eq", "filter"], songs: [], flags: ["outdoors"], cleared: ["practice-xf", "cellar", "lockin", "practice-filter"] },
  { id: "nowland", label: "NOWLAND", step: 10, map: "nowland", x: 8, y: 8, skills: ["crossfade", "eq", "filter"], songs: ["kingsland"], flags: ["outdoors"], cleared: ["practice-xf", "cellar", "lockin", "dalston"] },
  { id: "berlin", label: "BERLIN", step: 12, map: "berlin", x: 8, y: 8, skills: ["crossfade", "eq", "filter", "bassswap"], songs: ["kingsland"], flags: ["outdoors", "metSable"], cleared: ["nowland"] },
  { id: "la", label: "LOS ANGELES", step: 13, map: "la", x: 8, y: 8, skills: ["crossfade", "eq", "filter", "bassswap", "quickcut"], songs: ["kingsland", "warehouse"], flags: ["outdoors", "metSable"], cleared: ["nowland", "bunker"] },
  { id: "rio", label: "RIO", step: 14, map: "rio", x: 8, y: 8, skills: ["crossfade", "eq", "filter", "bassswap", "quickcut", "phrase"], songs: ["kingsland", "warehouse", "rua"], flags: ["outdoors", "metSable"], cleared: ["nowland", "bunker", "hangar"] },
  { id: "tokyo", label: "TOKYO", step: 15, map: "tokyo", x: 8, y: 8, skills: ["crossfade", "eq", "filter", "bassswap", "quickcut", "phrase", "filterbuild"], songs: ["kingsland", "warehouse", "rua", "grid"], flags: ["outdoors", "metSable"], cleared: ["nowland", "bunker", "hangar", "selva"] },
  { id: "drift", label: "DRIFTWOOD", step: 16, map: "aus", x: 8, y: 8, skills: ["crossfade", "eq", "filter", "bassswap", "quickcut", "phrase", "filterbuild", "longblend"], songs: ["kingsland", "sunset", "grid"], flags: ["outdoors", "metSable"], cleared: ["circuit"] },
  { id: "cape", label: "CAPE TOWN", step: 17, map: "africa", x: 8, y: 8, skills: ["crossfade", "eq", "filter", "bassswap", "quickcut", "phrase", "filterbuild", "longblend", "crowdread"], songs: ["kingsland", "sunset", "pulse"], flags: ["outdoors", "metSable"], cleared: ["driftwood"] },
  { id: "miami", label: "RIPTIDE", step: 18, map: "miami", x: 8, y: 8, skills: ["crossfade", "eq", "filter", "bassswap", "quickcut", "phrase", "filterbuild", "longblend", "crowdread", "doubledrop"], songs: ["kingsland", "pulse", "riptide"], flags: ["outdoors", "metSable"], cleared: ["baobab"] },
  { id: "offer", label: "THE OFFER", step: 19, map: "miami", x: 8, y: 7, skills: ["crossfade", "eq", "filter", "bassswap", "quickcut", "phrase", "filterbuild", "longblend", "crowdread", "doubledrop"], songs: ["riptide"], flags: ["outdoors", "metSable"], cleared: ["riptide"] },
  { id: "sign", label: "MERIDIAN", step: 20, map: "tower", x: 8, y: 8, skills: ["crossfade", "eq", "filter", "doubledrop"], songs: ["riptide"], flags: ["outdoors", "signed"], cleared: ["riptide"] },
  { id: "wave", label: "WAVELENGTH", step: 21, map: "loft", x: 8, y: 8, skills: ["crossfade", "eq", "filter", "doubledrop"], songs: ["open"], flags: ["outdoors", "signed", "wave"], cleared: ["glasshall"] },
];

export class JumpGame {
  pad: Pad;
  audio = new MixerAudio();
  mode: Mode = "title";
  save: Save | null = null;
  stored: Save | null = null;
  sel = 0;
  heroPick: HeroId = "aj";
  voice: Pronoun = "they";
  saveClock = 0;
  dir: Dir = 0;
  step: { dir: Dir; t: number } | null = null;
  anim = 0;
  moving = false;
  dialog: Dialog | null = null;
  line = 0;
  page = 0;
  reveal = 0;
  choice = 0;
  menu = 0;
  toast = "";
  toastT = 0;
  time = 0;
  blink = 0;
  shake = 0;
  gig: GigRun | null = null;
  pending: Dialog | null = null;
  creditY = 150;
  resultStars = 1;
  resultNote = "";
  chrome: Chrome = "pad";
  onChrome: (chrome: Chrome, led: string) => void;
  private prev = { a: false, b: false, start: false };
  private focusX = 0;
  private focusZ = 0;
  private focusMap = "";
  private focusReady = false;
  private px = 0;
  private py = 0;
  private posMap = "";
  private forceA = false;
  private forceB = false;
  private forceStart = false;

  constructor(pad: Pad, onChrome: (chrome: Chrome, led: string) => void) {
    this.pad = pad;
    this.onChrome = onChrome;
    try {
      validateMaps();
    } catch (err) {
      console.error(err);
    }
    this.stored = loadSave();
    const mute = typeof localStorage !== "undefined" && localStorage.getItem("jumpup-mute") === "1";
    this.audio.muted = mute;
  }

  private setMode(mode: Mode) {
    this.mode = mode;
    const chrome: Chrome = mode === "gig" || (mode === "pause" && this.gig != null) ? "mixer" : "pad";
    if (chrome !== this.chrome) {
      this.chrome = chrome;
      this.emit();
    }
  }

  private emit() {
    const led = this.save ? leagueOf(this.save).led : "#e8d44d";
    this.onChrome(this.chrome, led);
  }

  toggleMute() {
    this.audio.setMuted(!this.audio.muted);
    this.audio.ensure();
    try {
      localStorage.setItem("jumpup-mute", this.audio.muted ? "1" : "0");
    } catch {
      /* ignore */
    }
  }

  update(dt: number) {
    this.time += dt;
    this.blink += dt;
    if (this.toastT > 0) this.toastT -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 8);
    const a = (this.pad.a && !this.prev.a) || this.forceA;
    const b = (this.pad.b && !this.prev.b) || this.forceB;
    const start = (this.pad.start && !this.prev.start) || this.forceStart;
    this.forceA = false;
    this.forceB = false;
    this.forceStart = false;
    this.prev.a = this.pad.a;
    this.prev.b = this.pad.b;
    this.prev.start = this.pad.start;

    if (this.mode === "gig") this.updateGig(dt, a, b, start);
    else if (this.mode === "world") this.updateWorld(dt, a, b, start);
    else if (this.mode === "talk") this.updateTalk(a, b);
    else if (this.mode === "credits") this.updateCredits(dt, a);
    else this.updateMenus(dt, a, b, start);

    if (this.mode === "gig") this.audio.tick();
    const roaming = this.mode !== "gig" && this.mode !== "pause";
    this.audio.setBed(roaming);
    if (roaming) this.audio.tickBed(this.save ? HEROES[this.save.hero].style : "liquid");
    if (this.save && (this.mode === "world" || this.mode === "talk")) {
      this.saveClock += dt;
      if (this.saveClock > 4) {
        this.saveClock = 0;
        this.save.dir = this.dir;
        writeSave(this.save);
      }
    }
  }

  private updateMenus(dt: number, a: boolean, b: boolean, start: boolean) {
    if (this.mode === "title") {
      if (a || start) {
        this.sel = 0;
        this.setMode(this.stored ? "file" : "hero");
        try {
          this.audio.ensure();
          this.audio.blip(true);
        } catch {
          /* ignore */
        }
      }
      return;
    }
    const lists = this.listItems();
    if (this.edgeDir(dt)) {
      if (this.mode === "hero") {
        const order: HeroId[] = ["aj", "ortizem", "voltrix"];
        const i = order.indexOf(this.heroPick);
        if (this.held("left")) this.heroPick = order[(i + 2) % 3];
        if (this.held("right")) this.heroPick = order[(i + 1) % 3];
        this.audio.blip();
      } else if (this.mode === "prep" || this.mode === "crate") {
        this.nudgeCrate();
      } else if (lists.length) {
        if (this.held("up")) this.sel = (this.sel + lists.length - 1) % lists.length;
        if (this.held("down")) this.sel = (this.sel + 1) % lists.length;
        this.audio.blip();
      }
    }
    if (b) {
      this.back();
      return;
    }
    if (!(a || start)) return;
    this.audio.blip(true);
    this.activate(lists);
  }

  private dirTimer = 0;
  private choiceCool = 0;
  private edgeDir(dt: number) {
    const held = this.pad.up || this.pad.down || this.pad.left || this.pad.right;
    if (!held) {
      this.dirTimer = 0;
      return false;
    }
    this.dirTimer -= dt;
    if (this.dirTimer <= 0) {
      this.dirTimer = 0.16;
      return true;
    }
    return false;
  }

  private held(which: "up" | "down" | "left" | "right") {
    return this.pad[which];
  }

  private listItems(): { id: string; label: string }[] {
    const save = this.save;
    if (this.mode === "file") {
      return [
        ...(this.stored ? [{ id: "continue", label: "CONTINUE" }] : []),
        { id: "new", label: "NEW GAME" },
      ];
    }
    if (this.mode === "confirm") return [
      { id: "yes", label: "OVERWRITE" },
      { id: "no", label: "CANCEL" },
    ];
    if (this.mode === "voice") return [
      { id: "she", label: "SHE" },
      { id: "he", label: "HE" },
      { id: "they", label: "THEY" },
    ];
    if (this.mode === "menu") return [
      { id: "skills", label: "SKILLS" },
      { id: "codex", label: "CODEX" },
      { id: "crate", label: "CRATE" },
      { id: "shop", label: "SHOP" },
      { id: "status", label: "STATUS" },
      { id: "save", label: "SAVE" },
      { id: "title", label: "TITLE" },
    ];
    if (this.mode === "shop" && save) {
      return TRACKS.filter((t) => t.style === HEROES[save.hero].style && (t.price > 0 || save.songs.includes(t.id))).map((t) => ({
        id: t.id,
        label: save.songs.includes(t.id) ? `${t.title}` : `${t.title} ${t.price}`,
      }));
    }
    if (this.mode === "travel" && save) {
      return TRAVEL.filter((t) => t.need(save)).map((t) => ({ id: t.map, label: t.label }));
    }
    if (this.mode === "arenas") {
      return ARENAS.map((id) => ({ id, label: GIGS[id].name }));
    }
    if (this.mode === "pick" && save) {
      return save.songs.map((id) => ({ id, label: trackById(id).title }));
    }
    if (this.mode === "skills" && save) {
      return SKILLS.map((s) => ({
        id: s.id,
        label: save.skills.includes(s.id) ? `${s.name} LV${rankOf(save.xp[s.id] ?? 0)}` : s.name,
      }));
    }
    if (this.mode === "codex" && save) {
      const known = SKILLS.filter((s) => save.codex.includes(s.id));
      return known.length ? known.map((s) => ({ id: s.id, label: s.name })) : [{ id: "none", label: "EMPTY" }];
    }
    if (this.mode === "pause") return [
      { id: "resume", label: "RESUME" },
      { id: "quitset", label: "END SET" },
    ];
    return [];
  }

  private activate(items: { id: string; label: string }[]) {
    if (this.mode === "hero") {
      if (this.heroPick === "voltrix") {
        this.sel = 2;
        this.setMode("voice");
      } else {
        this.begin(this.heroPick, HEROES[this.heroPick].pronouns);
      }
      return;
    }
    if (this.mode === "prep") {
      this.beginGig();
      return;
    }
    if (this.mode === "result") {
      this.leaveResult();
      return;
    }
    if (this.mode === "status") {
      this.setMode("menu");
      return;
    }
    const item = items[this.sel];
    if (!item) return;
    if (this.mode === "file") {
      if (item.id === "continue" && this.stored) {
        this.save = structuredClone(this.stored);
        this.dir = this.save.dir;
        this.setMode("world");
        this.emit();
        this.toastMsg(objective(this.save));
      } else if (this.stored) this.setMode("confirm");
      else this.setMode("hero");
      return;
    }
    if (this.mode === "confirm") {
      if (item.id === "yes") this.setMode("hero");
      else this.setMode("file");
      return;
    }
    if (this.mode === "voice") {
      this.begin("voltrix", item.id as Pronoun);
      return;
    }
    if (this.mode === "menu" && this.save) {
      if (item.id === "save") {
        writeSave(this.save);
        this.toastMsg("SAVED");
        this.setMode("world");
      } else if (item.id === "title") {
        writeSave(this.save);
        this.stored = structuredClone(this.save);
        this.setMode("title");
      } else if (item.id === "shop" && this.save.step < 2) {
        this.toastMsg("SHOP OPENS AFTER NIA");
      } else {
        this.sel = 0;
        this.setMode(item.id as Mode);
      }
      return;
    }
    if (this.mode === "shop" && this.save) {
      const track = trackById(item.id);
      if (this.save.songs.includes(track.id)) this.toastMsg("ALREADY IN THE CRATE");
      else if (track.price <= 0) this.toastMsg("NOT FOR SALE");
      else if (this.save.points < track.price) this.toastMsg("NOT ENOUGH POINTS");
      else {
        this.save.points -= track.price;
        this.save.songs.push(track.id);
        writeSave(this.save);
        this.toastMsg(`GOT ${track.title}`);
      }
      return;
    }
    if (this.mode === "travel" && this.save) {
      this.warp(item.id, 8, 7);
      this.setMode("world");
      return;
    }
    if (this.mode === "arenas" && this.save) {
      this.openPrep(item.id);
      return;
    }
    if (this.mode === "pick" && this.save) {
      const songs = this.save.songs;
      const idx = Math.max(0, songs.indexOf(item.id));
      const other = songs[(idx + 1) % songs.length] ?? item.id;
      this.save.crate = [item.id, other];
      this.pendingGig = "busk";
      this.audio.ensure();
      this.beginGig();
      return;
    }
    if (this.mode === "pause") {
      if (item.id === "resume") {
        this.audio.resume();
        this.setMode("gig");
      } else this.finishGig(true);
      return;
    }
  }

  private back() {
    this.audio.blip();
    const backToWorld = new Set(["menu", "shop", "crate", "skills", "codex", "status", "travel", "arenas", "pick"]);
    if (backToWorld.has(this.mode)) {
      const home = this.mode === "menu" || this.mode === "travel" || this.mode === "arenas" || this.mode === "pick";
      this.setMode(home ? "world" : "menu");
      if (this.mode === "world") this.menu = 0;
      return;
    }
    if (this.mode === "prep") {
      this.setMode("world");
      return;
    }
    if (this.mode === "pause") {
      this.audio.resume();
      this.setMode("gig");
      return;
    }
    if (this.mode === "file" || this.mode === "hero" || this.mode === "confirm" || this.mode === "voice") {
      this.setMode("title");
    }
  }

  private begin(hero: HeroId, pronouns: Pronoun) {
    this.save = freshSave(hero, pronouns);
    this.dir = 3;
    this.stored = null;
    writeSave(this.save);
    this.dialog = opening(this.save);
    this.line = 0;
    this.page = 0;
    this.reveal = 0;
    this.choice = 0;
    this.setMode("talk");
    this.emit();
  }

  private updateWorld(dt: number, a: boolean, b: boolean, start: boolean) {
    const save = this.save;
    if (!save) return;
    if (b || start) {
      this.sel = 0;
      this.audio.blip();
      this.setMode("menu");
      return;
    }
    this.slide(dt);
    if (a) this.interact();
  }

  private ensurePos() {
    const save = this.save;
    if (!save || this.posMap === save.map) return;
    this.px = save.x;
    this.py = save.y;
    this.posMap = save.map;
  }

  private slide(dt: number) {
    const save = this.save;
    if (!save) return;
    this.ensurePos();
    const map = MAPS[save.map];
    if (!map) return;
    let ix = (this.pad.right ? 1 : 0) - (this.pad.left ? 1 : 0);
    let iy = (this.pad.down ? 1 : 0) - (this.pad.up ? 1 : 0);
    const stick = Math.hypot(this.pad.nx, this.pad.ny);
    if (stick > 0.12) {
      ix += this.pad.nx;
      iy += this.pad.ny;
    }
    const len = Math.hypot(ix, iy);
    if (len < 0.08) {
      this.moving = false;
      return;
    }
    const power = this.pad.left || this.pad.right || this.pad.up || this.pad.down ? 1 : Math.min(1, stick);
    const step = 4.4 * power * dt;
    const vx = (ix / len) * step;
    const vy = (iy / len) * step;
    if (this.blocked(map, this.px, this.py)) this.unstick(map);
    this.tryMove(map, vx, 0);
    this.tryMove(map, 0, vy);
    this.moving = true;
    this.anim += dt * 10;
    if (Math.abs(ix) > Math.abs(iy)) this.dir = ix < 0 ? 1 : 2;
    else this.dir = iy < 0 ? 3 : 0;
    save.dir = this.dir;
    const tileX = Math.floor(this.px + 0.5);
    const tileY = Math.floor(this.py + 0.5);
    if (tileX === save.x && tileY === save.y) return;
    const warp = map.warps.find((w) => w.x === tileX && w.y === tileY);
    if (warp) {
      if (save.map === "bedroom" && warp.to === "london" && !save.flags.outdoors && save.step < 2) {
        this.px = save.x;
        this.py = save.y;
        this.toastMsg("FINISH THE DRILL FIRST");
        return;
      }
      this.warp(warp.to, warp.tx, warp.ty);
      return;
    }
    save.x = tileX;
    save.y = tileY;
  }

  private blocked(map: GameMap, x: number, y: number) {
    const r = 0.18;
    const cx = x + 0.5;
    const cy = y + 0.5;
    const spots: [number, number][] = [
      [cx - r, cy - r],
      [cx + r, cy - r],
      [cx - r, cy + r],
      [cx + r, cy + r],
    ];
    return spots.some(([sx, sy]) => {
      const tx = Math.floor(sx);
      const ty = Math.floor(sy);
      return !inBounds(map, tx, ty) || isSolid(map, tx, ty);
    });
  }

  private tryMove(map: GameMap, vx: number, vy: number) {
    if (vx === 0 && vy === 0) return;
    const nx = this.px + vx;
    const ny = this.py + vy;
    if (!this.blocked(map, nx, ny)) {
      this.px = nx;
      this.py = ny;
      return;
    }
    const nudges = [0.45, -0.45, 0.25, -0.25];
    if (vx !== 0) {
      for (const n of nudges) {
        if (!this.blocked(map, nx, this.py + n)) {
          this.px = nx;
          this.py += n;
          return;
        }
      }
    }
    if (vy !== 0) {
      for (const n of nudges) {
        if (!this.blocked(map, this.px + n, ny)) {
          this.py = ny;
          this.px += n;
          return;
        }
      }
    }
  }

  private unstick(map: GameMap) {
    const rings = [0.2, 0.45, 0.7, 1];
    for (const d of rings) {
      for (const [dx, dy] of [[0, -d], [0, d], [-d, 0], [d, 0], [d, d], [-d, d], [d, -d], [-d, -d]] as [number, number][]) {
        if (!this.blocked(map, this.px + dx, this.py + dy)) {
          this.px += dx;
          this.py += dy;
          return;
        }
      }
    }
  }

  private moveDir(): Dir | null {
    let up = this.pad.up;
    let down = this.pad.down;
    let left = this.pad.left;
    let right = this.pad.right;
    const ax = Math.abs(this.pad.nx);
    const ay = Math.abs(this.pad.ny);
    if (ax > 0.42 || ay > 0.42) {
      if (ay >= ax) {
        if (this.pad.ny < 0) up = true;
        else down = true;
      } else if (this.pad.nx < 0) left = true;
      else right = true;
    }
    if (up) return 3;
    if (down) return 0;
    if (left) return 1;
    if (right) return 2;
    return null;
  }

  private finishStep() {
    const save = this.save;
    const step = this.step;
    this.step = null;
    if (!save || !step) return;
    save.x += DX[step.dir];
    save.y += DY[step.dir];
    const map = MAPS[save.map];
    const warp = map.warps.find((w) => w.x === save.x && w.y === save.y);
    if (warp) {
      if (save.map === "bedroom" && warp.to === "london" && !save.flags.outdoors && save.step < 2) {
        save.x -= DX[step.dir];
        save.y -= DY[step.dir];
        this.toastMsg("FINISH THE DRILL FIRST");
        return;
      }
      this.warp(warp.to, warp.tx, warp.ty);
      return;
    }
  }

  private warp(map: string, x: number, y: number) {
    if (!this.save) return;
    this.save.map = map;
    this.save.x = x;
    this.save.y = y;
    this.px = x;
    this.py = y;
    this.posMap = map;
    this.step = null;
    this.focusReady = false;
    if (REGION_GIFTS[map] && !this.save.flags[`crate-${map}`]) {
      this.save.flags[`crate-${map}`] = true;
      const gift = nextTune(this.save);
      if (gift) {
        this.save.songs.push(gift.id);
        this.toastMsg(`NEW TUNE ${gift.title}`);
      }
    }
    writeSave(this.save);
  }

  devBeats() {
    return DEV_JUMPS.map((beat) => ({ id: beat.id, label: beat.label }));
  }

  devJump(id: string) {
    const beat = DEV_JUMPS.find((item) => item.id === id);
    if (!beat) return;
    if (!this.save) {
      this.save = freshSave("aj", "they");
      this.dir = 3;
      this.stored = null;
    }
    const save = this.save;
    this.dialog = null;
    this.gig = null;
    this.pending = null;
    this.audio.stop();
    save.step = beat.step;
    save.map = beat.map;
    save.x = beat.x;
    save.y = beat.y;
    this.px = beat.x;
    this.py = beat.y;
    this.posMap = beat.map;
    this.focusReady = false;
    this.step = null;
    for (const skill of beat.skills) {
      if (!save.skills.includes(skill)) save.skills.push(skill);
      if (!save.codex.includes(skill)) save.codex.push(skill);
    }
    const known = new Set(TRACKS.map((track) => track.id));
    const gift = heroGift(save.hero);
    for (const song of [gift, ...beat.songs]) {
      if (known.has(song) && !save.songs.includes(song)) save.songs.push(song);
    }
    if (save.songs.length >= 2) save.crate = [save.songs[0], save.songs[1]];
    for (const flag of beat.flags) save.flags[flag] = true;
    for (const gig of beat.cleared) {
      if (!save.cleared.includes(gig)) save.cleared.push(gig);
    }
    writeSave(save);
    this.toastMsg(beat.label);
    this.setMode("world");
    this.emit();
  }

  private here() {
    this.ensurePos();
    return { x: Math.floor(this.px + 0.5), y: Math.floor(this.py + 0.5) };
  }

  private nearestNpc() {
    const save = this.save;
    if (!save) return null;
    const map = MAPS[save.map];
    const { x, y } = this.here();
    const facing = map.npcs.find((n) => n.x === x + DX[this.dir] && n.y === y + DY[this.dir]);
    if (facing) return facing;
    return map.npcs.find((n) => Math.abs(n.x - x) + Math.abs(n.y - y) <= 1) ?? null;
  }

  private interact() {
    const save = this.save;
    if (!save) return;
    const map = MAPS[save.map];
    const { x, y } = this.here();
    const aheadX = x + DX[this.dir];
    const aheadY = y + DY[this.dir];
    const facing = map.npcs.find((n) => n.x === aheadX && n.y === aheadY);
    const named =
      facing && !facing.who.startsWith("local:")
        ? facing
        : map.npcs.find((n) => !n.who.startsWith("local:") && Math.abs(n.x - x) + Math.abs(n.y - y) <= 1);
    const spot =
      map.spots.find((s) => s.x === x && s.y === y) ?? map.spots.find((s) => s.x === aheadX && s.y === aheadY);
    const door =
      map.venues.find((v) => v.x === aheadX && v.y === aheadY) ?? map.venues.find((v) => v.x === x && v.y === y);
    if (named && !spot) {
      this.openDialog(talkTo(named.who, { ...save, map: save.map }));
      return;
    }
    if (spot) {
      this.openBusk();
      return;
    }
    if (tileAt(map, aheadX, aheadY) === "B" || tileAt(map, aheadX, aheadY) === "K" || this.besideLaptop()) {
      this.openLaptop();
      return;
    }
    if (door) {
      this.promptVenue(door.gig);
      return;
    }
    if (facing) this.openDialog(talkTo(facing.who, { ...save, map: save.map }));
  }

  loadLevel(id: string) {
    if (!this.save || !GIGS[id]) return;
    this.dialog = null;
    this.audio.ensure();
    this.pendingGig = id;
    this.beginGig();
  }

  playGig() {
    if (!this.save || this.mode !== "world") return;
    const id = this.markedGig();
    if (!id) return;
    this.audio.ensure();
    if (id === "cellar" && !this.save.cleared.includes("cellar")) {
      this.audio.preload(["/tunes/barrier-call.wav", "/tunes/pull-up-again.wav"]);
      this.openDialog(cellarBrief());
      return;
    }
    this.openPrep(id);
  }

  private markedGig() {
    const save = this.save;
    if (!save) return "";
    const id = ({ 3: "cellar", 6: "lockin", 9: "dalston" } as Record<number, string>)[save.step] ?? "";
    if (!id || !GIGS[id]) return "";
    if (save.cleared.includes(id)) return id;
    if (powerOf(save) < needPower(id)) return "";
    return id;
  }

  private playLabel() {
    const id = this.markedGig();
    return id ? `PLAY ${GIGS[id].name}` : "";
  }

  private besideLaptop() {
    const save = this.save;
    if (!save) return false;
    const deck = MAPS[save.map]?.deck;
    if (!deck) return false;
    return Math.abs(save.x - deck.x) + Math.abs(save.y - deck.y) === 1;
  }

  private openLaptop() {
    const loads = this.practiceLoads();
    if (!loads.length) return;
    this.openDialog({
      lines: [{ who: "LAPTOP", text: "Your decks. Pick what you want to run." }],
      choices: [
        ...loads.map((item) => ({
          label: item.label.replace(/^LOAD /, ""),
          effect: { op: "gig" as const, id: item.id },
        })),
        { label: "LEAVE" },
      ],
    });
  }

  private practiceLoads(): { id: string; label: string }[] {
    const save = this.save;
    if (!save) return [];
    if (!save.skills.includes("crossfade")) return [{ id: "practice-xf", label: "LOAD LEVEL" }];
    const list = [{ id: "jam-xf", label: "LOAD CROSSFADER" }];
    if (save.skills.includes("eq")) list.push({ id: "jam-eq", label: "LOAD EQ" });
    if (save.skills.includes("filter")) list.push({ id: "jam-filter", label: "LOAD FILTER" });
    list.push({ id: "jam-free", label: "LOAD FREE MIX" });
    return list;
  }

  private openBusk() {
    const save = this.save;
    if (!save) return;
    if (!save.skills.includes("crossfade")) {
      this.openDialog({ lines: [{ who: "STREET", text: "Learn the fader on the laptop before you play out here." }] });
      return;
    }
    this.openDialog({
      lines: [
        { who: "STREET", text: "No one booked this corner. Pick a tune from the crate and play." },
        { who: "STREET", text: `Reps ${powerOf(save)}. Booked rooms open when the number is high enough.` },
      ],
      choices: [
        { label: "BUSK", effect: { op: "busk" } },
        { label: "LEAVE" },
      ],
    });
  }

  private promptVenue(gigId: string) {
    const save = this.save;
    if (!save) return;
    const gig = GIGS[gigId];
    const done = save.cleared.includes(gigId) || save.step >= 22;
    const storyOk = done || save.step >= gig.needStep;
    const reps = powerOf(save);
    const need = needPower(gigId);
    if (!storyOk) {
      this.openDialog({ lines: [{ who: gig.name, text: "Bolted. You are not on this door yet." }] });
      return;
    }
    if (!done && reps < need) {
      this.openDialog({
        lines: [
          { who: gig.name, text: `${gig.name} wants ${need} reps. You have ${reps}.` },
          { who: gig.place, text: "Busk a corner, or play a room you already earned, until the number moves." },
        ],
      });
      return;
    }
    if (gigId === "cellar" && !save.cleared.includes("cellar")) {
      this.audio.ensure();
      this.audio.preload(["/tunes/barrier-call.wav", "/tunes/pull-up-again.wav"]);
      this.openDialog(cellarBrief());
      return;
    }
    this.openDialog({
      lines: [
        { who: gig.name, text: gig.blurb },
        { who: gig.place, text: save.cleared.includes(gigId) ? "Run it back?" : "You going on?" },
      ],
      choices: [
        { label: "PLAY", effect: { op: "gig", id: gigId } },
        { label: "LEAVE" },
      ],
    });
  }

  private openDialog(dialog: Dialog | null) {
    if (!dialog) return;
    this.dialog = dialog;
    this.line = 0;
    this.page = 0;
    this.reveal = 0;
    this.choice = 0;
    this.audio.blip();
    this.setMode("talk");
  }

  private updateTalk(a: boolean, b: boolean) {
    const dialog = this.dialog;
    if (!dialog) {
      this.setMode("world");
      return;
    }
    const current = dialog.lines[this.line];
    const cols = current?.face ? 17 : 23;
    const pages = wrap(current?.text ?? "", cols);
    const chunks: string[][] = [];
    for (let i = 0; i < pages.length; i += 3) chunks.push(pages.slice(i, i + 3));
    const chunk = chunks[this.page] ?? [""];
    const full = chunk.join(" ").length;
    if (this.reveal < full) {
      this.reveal += 48 * 0.016;
      if (a) this.reveal = full;
      return;
    }
    if (dialog.choices && this.line >= dialog.lines.length - 1 && this.page >= chunks.length - 1) {
      if (this.choiceCool > 0) this.choiceCool -= 0.016;
      if (this.pad.up && this.choiceCool <= 0) {
        this.choice = Math.max(0, this.choice - 1);
        this.choiceCool = 0.18;
      } else if (this.pad.down && this.choiceCool <= 0) {
        this.choice = Math.min(dialog.choices.length - 1, this.choice + 1);
        this.choiceCool = 0.18;
      }
      if (!this.pad.up && !this.pad.down) this.choiceCool = 0;
      if (b) {
        this.dialog = null;
        this.setMode("world");
        return;
      }
      if (!a) return;
      const pick = dialog.choices[this.choice];
      this.audio.blip(true);
      if (pick?.next) {
        this.dialog = pick.next;
        this.line = 0;
        this.page = 0;
        this.reveal = 0;
        return;
      }
      this.dialog = null;
      if (pick?.effect) this.apply(pick.effect);
      else this.setMode("world");
      return;
    }
    if (!a && !b) return;
    if (this.page < chunks.length - 1) {
      this.page += 1;
      this.reveal = 0;
      this.audio.blip();
      return;
    }
    if (this.line < dialog.lines.length - 1) {
      this.line += 1;
      this.page = 0;
      this.reveal = 0;
      this.audio.blip();
      return;
    }
    const effect = dialog.effect;
    this.dialog = null;
    if (effect) this.apply(effect);
    else this.setMode("world");
  }

  private apply(effect: Effect) {
    const save = this.save;
    if (!save) return;
    switch (effect.op) {
      case "noop":
        this.setMode("world");
        break;
      case "and":
        for (const child of effect.list) this.apply(child);
        break;
      case "step":
        if (save.step < effect.to) save.step = effect.to;
        this.toastMsg(objective(save));
        writeSave(save);
        if (this.mode !== "gig" && this.mode !== "prep" && this.mode !== "credits") this.setMode("world");
        break;
      case "flag":
        save.flags[effect.key] = true;
        writeSave(save);
        if (this.mode === "talk") this.setMode("world");
        break;
      case "skill":
        this.giveSkill(effect.id);
        if (this.mode === "talk") this.setMode("world");
        break;
      case "song":
        const wanted = TRACKS.find((t) => t.id === effect.id);
        const fit = wanted && wanted.style === HEROES[save.hero].style ? wanted.id : nextTune(save)?.id;
        if (fit && !save.songs.includes(fit)) {
          save.songs.push(fit);
          this.toastMsg(`TUNE ${trackById(fit).title}`);
        }
        writeSave(save);
        if (this.mode === "talk") this.setMode("world");
        break;
      case "gig":
        if (effect.id.startsWith("practice") || effect.id.startsWith("jam") || effect.id === "rival" || effect.id === "busk" || effect.id === "cellar") {
          this.pendingGig = effect.id;
          this.audio.ensure();
          this.beginGig();
        } else this.openPrep(effect.id);
        break;
      case "busk":
        this.sel = 0;
        this.setMode("pick");
        break;
      case "shop":
        this.sel = 0;
        this.setMode("shop");
        break;
      case "travel":
        this.sel = 0;
        this.setMode("travel");
        break;
      case "arenas":
        this.sel = 0;
        this.setMode("arenas");
        break;
      case "warp":
        this.warp(effect.map, effect.x, effect.y);
        this.setMode("world");
        break;
      case "credits":
        this.creditY = 150;
        this.setMode("credits");
        break;
      default:
        this.setMode("world");
    }
  }

  private giveSkill(id: SkillId) {
    const save = this.save;
    if (!save) return;
    if (!save.skills.includes(id)) save.skills.push(id);
    if (!save.codex.includes(id)) save.codex.push(id);
    this.toastMsg(`LEARNED ${skillName(id)}`);
    writeSave(save);
  }

  private nudgeCrate() {
    const save = this.save;
    if (!save || save.songs.length === 0) return;
    const slot = this.pad.up || this.held("up") ? 0 : 1;
    const which: 0 | 1 = this.pad.left || this.pad.up ? 0 : 1;
    if (this.mode === "crate" || this.mode === "prep") {
      if (this.pendingGig === "cellar") return;
      const idx = Math.max(0, save.songs.indexOf(save.crate[which]));
      const next = save.songs[(idx + 1) % save.songs.length];
      save.crate[which] = next;
      this.audio.blip();
    }
    void slot;
  }

  private openPrep(gigId: string) {
    if (!this.save) return;
    if (!GIGS[gigId]) return;
    this.gig = null;
    this.pendingGig = gigId;
    if (gigId === "cellar") {
      this.save.crate = ["barrier-call", "pull-up-again"];
      this.audio.preload(["/tunes/barrier-call.wav", "/tunes/pull-up-again.wav"]);
    }
    this.setMode("prep");
  }

  pendingGig = "cellar";

  private beginGig() {
    const save = this.save;
    if (!save) return;
    const gig = GIGS[this.pendingGig];
    if (!gig) return;
    if (gig.id.startsWith("practice") || gig.id.startsWith("jam")) this.faceDeck();
    else {
      save.dir = 3;
      this.dir = 3;
    }
    const owned = new Set(save.skills);
    if (!owned.has("crossfade") && gig.id !== "practice-xf") owned.add("crossfade");
    const script = gig.script ?? this.autoScript(gig.count, [...owned]);
    const cellar = gig.id === "cellar";
    const [deckA, deckB] = cellar
      ? [trackById("barrier-call"), trackById("pull-up-again")]
      : levelDecks(save);
    save.crate = [deckA.id, deckB.id];
    const bpm = Math.round((deckA.bpm + deckB.bpm) / 2);
    const bar = 240 / bpm;
    const lead = Math.max(bar * 2, Math.round((gig.lead ?? 3) / bar) * bar);
    const gap = Math.max(bar * 2, Math.round(gig.spacing / bar) * bar);
    const cues: Cue[] = script.map((type, i) => ({
      t: lead + i * gap,
      type: save.skills.includes(type) || type === "crossfade" ? type : "crossfade",
      incoming: i % 2 === 0 ? "B" : "A",
      judged: false,
      grade: 0,
    }));
    if (cellar) {
      cues.splice(0, cues.length, { t: 27.8, type: "crossfade", incoming: "B", judged: false, grade: 0 });
    }
    this.gig = {
      id: gig.id,
      t: 0,
      cues,
      xf: 8,
      eq: [
        [1, 1, 1],
        [1, 1, 1],
      ],
      filt: [2, 2],
      score: 0,
      combo: 0,
      best: 0,
      crowd: 46,
      popup: "",
      popupT: 0,
      samples: [],
      xp: {},
      mudT: 0,
      first: !save.cleared.includes(gig.id),
      scoredBar: 0,
      bars: 0,
      barsHit: 0,
      touched: false,
      bpm,
    };
    this.audio.ensure();
    if (cellar) this.audio.startFiles(["/tunes/barrier-call.wav", "/tunes/pull-up-again.wav"], [0, 16.7]);
    else this.audio.start(deckA.style, deckB.style, bpm);
    this.audio.setMix(this.gig.xf, this.gig.eq[0], this.gig.eq[1], this.gig.filt[0], this.gig.filt[1]);
    this.audio.setCrowd(0.2);
    this.setMode("gig");
  }

  private faceDeck() {
    const save = this.save;
    if (!save) return;
    const map = MAPS[save.map];
    const deck = map?.deck;
    if (!map || !deck) return;
    const y = deck.y + 1;
    if (!inBounds(map, deck.x, y) || isSolid(map, deck.x, y)) return;
    save.x = deck.x;
    save.y = y;
    this.px = deck.x;
    this.py = y;
    this.posMap = save.map;
    save.dir = 3;
    this.dir = 3;
    this.step = null;
    this.focusReady = false;
  }

  private drillOpen(kind: "eq" | "filter") {
    const id = this.gig?.id ?? "";
    if (kind === "eq") return id === "practice-eq" || id === "jam-eq";
    return id === "practice-filter" || id === "jam-filter";
  }

  private autoScript(count: number, skills: SkillId[]): SkillId[] {
    const pool = skills.filter((s) => s !== "crowdread");
    const cycle = pool.length ? pool : (["crossfade"] as SkillId[]);
    return Array.from({ length: count }, (_, i) => cycle[i % cycle.length]);
  }

  private updateGig(dt: number, a: boolean, b: boolean, start: boolean) {
    const gig = this.gig;
    const save = this.save;
    if (!gig || !save) return;
    if (start || b) {
      this.audio.suspend();
      this.sel = 0;
      this.setMode("pause");
      return;
    }
    if (this.pad.xf !== null) gig.xf = this.pad.xf;
    else {
      if (this.pad.left) gig.xf = Math.max(0, gig.xf - 70 * dt);
      if (this.pad.right) gig.xf = Math.min(100, gig.xf + 70 * dt);
    }
    while (this.pad.bands.length) {
      const band = this.pad.bands.shift();
      if (!band) break;
      if (band.index < 3) {
        if (save.skills.includes("eq") || this.drillOpen("eq")) {
          gig.eq[band.deck][band.index] = (gig.eq[band.deck][band.index] + 1) % 3;
        }
      } else if (save.skills.includes("filter") || this.drillOpen("filter")) {
        gig.filt[band.deck] = (gig.filt[band.deck] + 1) % 3;
      }
    }
    void a;
    this.audio.setMix(gig.xf, gig.eq[0], gig.eq[1], gig.filt[0], gig.filt[1]);
    if (!this.audio.live) return;
    gig.t += dt;
    gig.samples.push({ t: gig.t, xf: gig.xf, low: [gig.eq[0][0], gig.eq[1][0]], filt: [...gig.filt] });
    if (gig.samples.length > 240) gig.samples.splice(0, gig.samples.length - 240);
    if (Math.abs(gig.xf - 8) > 5 || gig.eq.some((row) => row.some((v) => v !== 1)) || gig.filt.some((v) => v !== 2)) gig.touched = true;
    const muddy =
      save.skills.includes("eq") &&
      gig.eq[0][0] === 2 &&
      gig.eq[1][0] === 2 &&
      gig.xf > 22 &&
      gig.xf < 78;
    if (muddy) {
      const drain = save.hero === "ortizem" ? 10 : 16;
      gig.crowd = Math.max(0, gig.crowd - drain * dt);
      gig.mudT = 0.4;
      if (gig.popup !== "MUD") {
        gig.popup = "MUD";
        gig.popupT = 0.6;
      }
    } else gig.mudT = Math.max(0, gig.mudT - dt);
    gig.crowd = Math.max(0, gig.crowd - 1.4 * dt);
    if (save.hero === "voltrix") gig.crowd = Math.min(100, gig.crowd + 0.4 * dt);
    this.audio.setCrowd(gig.crowd / 100);
    for (const cue of gig.cues) {
      if (cue.judged) continue;
      const widen = rankOf(save.xp[cue.type] ?? 0) >= 3 ? 0.08 : 0;
      if (gig.t < cue.t + 0.22 + widen) continue;
      const grade = this.judge(cue, gig, save);
      cue.judged = true;
      cue.grade = grade;
      this.pay(cue, grade, gig, save);
    }
    this.scoreBars(gig);
    if (gig.popupT > 0) gig.popupT -= dt;
    const end = (gig.cues[gig.cues.length - 1]?.t ?? 10) + (gig.id === "cellar" ? 18 : 2.4);
    if (gig.t >= end) this.finishGig(false);
  }

  private scoreBars(gig: GigRun) {
    const bar = 240 / gig.bpm;
    const done = Math.floor(gig.t / bar);
    while (gig.scoredBar < done) {
      const index = gig.scoredBar;
      gig.scoredBar += 1;
      const t0 = index * bar;
      const t1 = t0 + bar;
      const window = gig.samples.filter((s) => s.t >= t0 && s.t < t1);
      if (window.length < 2) continue;
      gig.bars += 1;
      const cue = gig.cues.find((c) => c.judged && c.t >= t0 - 0.05 && c.t < t1 + 0.05);
      if (cue) {
        if ((cue.grade ?? 0) > 0) gig.barsHit += 1;
        continue;
      }
      const side = this.featuredAt(gig, t0);
      const parked = window.filter((s) => (side === "A" ? s.xf < 38 : s.xf > 62)).length / window.length;
      const muddy = window.some((s) => s.low[0] === 2 && s.low[1] === 2 && s.xf > 22 && s.xf < 78);
      if (parked >= 0.65 && !muddy) gig.barsHit += 1;
    }
  }

  private featuredAt(gig: GigRun, t: number): "A" | "B" {
    let side: "A" | "B" = "A";
    for (const cue of gig.cues) {
      if (cue.t <= t) side = cue.incoming;
    }
    return side;
  }

  private judge(cue: Cue, gig: GigRun, save: Save): number {
    const lesson = gig.id === "practice-xf";
    const widen = rankOf(save.xp[cue.type] ?? 0) >= 3 ? 0.1 : 0;
    const before = lesson ? 1.5 : 0.7;
    const after = lesson ? 0.5 : 0.22;
    const window = gig.samples.filter((s) => s.t >= cue.t - before - widen && s.t <= cue.t + after + widen);
    if (!window.length) return 0;
    const inc = cue.incoming === "B" ? 1 : 0;
    const out = inc === 1 ? 0 : 1;
    const hold = this.span(window, (s) => Math.abs(s.xf - 50) < (cue.type === "phrase" ? 12 : 18));
    const minDist = Math.min(...window.map((s) => Math.abs(s.xf - 50)));
    const lowsOk = window.some((s) => s.low[inc] === 2 && s.low[out] === 0);
    const hero = save.hero;

    if (cue.type === "crossfade" || cue.type === "phrase") {
      if (gig.id === "cellar") {
        const ride = gig.samples.filter((s) => s.t >= cue.t - 2.2 && s.t <= cue.t + 0.9);
        if (ride.length < 2) return 0;
        const start = ride[0].xf;
        const end = ride[ride.length - 1].xf;
        const stuckMid = ride.filter((s) => s.xf > 38 && s.xf < 62).length / ride.length;
        if (start < 42 && end > 76 && stuckMid < 0.5) return 2;
        if (end > 68 && end - start > 20) return 1;
        return 0;
      }
      const need = lesson ? 0.26 : cue.type === "phrase" ? 0.28 : 0.22;
      const nice = lesson ? 0.1 : 0.1;
      if (hold > need && minDist < (cue.type === "phrase" ? 8 : lesson ? 16 : 12)) return 2;
      if (hold > nice || minDist < (lesson ? 22 : 18)) return 1;
      return 0;
    }
    if (cue.type === "eq") {
      if (gig.mudT > 0) return 0;
      if (lowsOk && minDist < 16) return 2;
      if (window.some((s) => s.low[inc] >= 1 && s.low[out] <= 1)) return 1;
      return 0;
    }
    if (cue.type === "bassswap") {
      const moved = window[window.length - 1].xf - window[0].xf;
      const toward = cue.incoming === "B" ? moved > 12 : moved < -12;
      if (lowsOk && toward && minDist < 20) return 2;
      if (lowsOk) return 1;
      return 0;
    }
    if (cue.type === "quickcut") {
      let best = 0;
      for (let i = 1; i < window.length; i++) {
        const rate = Math.abs(window[i].xf - window[i - 1].xf) / Math.max(0.016, window[i].t - window[i - 1].t);
        best = Math.max(best, rate);
      }
      const end = window[window.length - 1].xf;
      const arrived = cue.incoming === "B" ? end > 78 : end < 22;
      const niceArrive = cue.incoming === "B" ? end > 62 : end < 38;
      const spotRate = 240;
      if (best > spotRate && arrived) return 2;
      if (best > 120 && niceArrive) return 1;
      return 0;
    }
    if (cue.type === "longblend") {
      const loose = this.span(window, (s) => Math.abs(s.xf - 50) < 16);
      const need = hero === "aj" ? 0.35 : 0.5;
      if (loose > need) return 2;
      if (loose > need * 0.6) return 1;
      return 0;
    }
    if (cue.type === "filter" || cue.type === "filterbuild") {
      const opened = window.some((s, i) => s.filt[inc] === 2 && window.slice(0, i).some((p) => p.filt[inc] <= 1));
      const favor = cue.incoming === "B" ? gig.xf > 40 : gig.xf < 60;
      if (cue.type === "filterbuild") {
        const climbed = window[0].filt[inc] < window[window.length - 1].filt[inc] && window[window.length - 1].filt[inc] === 2;
        if (climbed && opened) return 2;
        if (window[window.length - 1].filt[inc] === 2) return 1;
        return 0;
      }
      if (opened && favor) return 2;
      if (opened) return 1;
      return 0;
    }
    if (cue.type === "doubledrop") {
      const both = this.span(window, (s) => s.filt[0] === 2 && s.filt[1] === 2 && Math.abs(s.xf - 50) < 18);
      if (both > 0.18) return 2;
      if (window.some((s) => s.filt[0] === 2 && s.filt[1] === 2)) return 1;
      return 0;
    }
    return minDist < 20 ? 1 : 0;
  }

  private span(window: Sample[], pred: (s: Sample) => boolean) {
    let total = 0;
    for (let i = 1; i < window.length; i++) {
      if (pred(window[i])) total += Math.max(0, window[i].t - window[i - 1].t);
    }
    return total;
  }

  private pay(cue: Cue, grade: number, gig: GigRun, save: Save) {
    if (grade <= 0) {
      return;
    }
    gig.combo += 1;
    gig.best = Math.max(gig.best, gig.combo);
    const mult = 1 + 0.25 * Math.min(gig.combo - 1, 8);
    const rank = rankOf(save.xp[cue.type] ?? 0);
    let points = (grade === 2 ? 100 : 55) * mult * (1 + (rank - 1) * 0.1);
    if (save.hero === "aj" && (cue.type === "quickcut" || trackById(save.crate[0]).style === "jumpup")) points *= 1.12;
    if (save.hero === "ortizem" && (cue.type === "longblend" || trackById(save.crate[0]).style === "liquid")) points *= 1.12;
    if (save.hero === "voltrix" && (cue.type === "filter" || cue.type === "filterbuild")) points *= 1.12;
    if (save.skills.includes("crowdread")) points += 12;
    gig.score += Math.round(points);
    gig.crowd = Math.min(100, gig.crowd + (grade === 2 ? 9 : 5));
    gig.popup = grade === 2 ? "SPOT ON" : "NICE";
    gig.popupT = 0.7;
    const gain = grade === 2 ? 2 : 1;
    gig.xp[cue.type] = (gig.xp[cue.type] ?? 0) + gain;
    if (!save.codex.includes(cue.type)) save.codex.push(cue.type);
  }

  private finishGig(quit: boolean) {
    const gig = this.gig;
    const save = this.save;
    if (!gig || !save) return;
    this.audio.stop();
    const ride = Math.min(gig.cues.length * 30, gig.barsHit * 12);
    gig.score += ride;
    const base = gig.cues.length * 100;
    const stars = gig.score >= base * 1.05 ? 3 : gig.score >= base * 0.62 ? 2 : 1;
    this.resultStars = stars;
    const style = HEROES[save.hero].style;
    let bonus = 0;
    if (trackById(save.crate[0]).style === style && trackById(save.crate[1]).style === style) {
      bonus = gig.cues.length * 8;
      gig.score += bonus;
    }
    if (!gig.touched) this.resultNote = "FADER NEVER MOVED. NOTHING TO SCORE";
    else if (bonus) this.resultNote = "ROOM KNOWS THIS SOUND";
    else if (quit) this.resultNote = "SET CUT SHORT";
    else this.resultNote = "ONLY THE MOVES YOU LANDED COUNT";
    const prev = save.stars[gig.id] ?? 0;
    if (gig.id !== "busk" && gig.id !== "rival" && stars > prev) save.stars[gig.id] = stars;
    save.lastStars = stars;
    const payout = Math.round(gig.score / 5) + (gig.first && gig.id !== "busk" && gig.id !== "rival" ? 30 : 8);
    save.points += payout;
    for (const [id, xp] of Object.entries(gig.xp) as [SkillId, number][]) {
      const before = rankOf(save.xp[id] ?? 0);
      save.xp[id] = (save.xp[id] ?? 0) + xp;
      const after = rankOf(save.xp[id] ?? 0);
      if (after > before) this.toastMsg(`${skillName(id)} RANK ${after}`);
    }
    const story = !gig.id.startsWith("practice") && !gig.id.startsWith("jam") && gig.id !== "busk" && gig.id !== "rival";
    if (!quit && (gig.id === "busk" || gig.id === "rival")) {
      save.xp.crossfade = (save.xp.crossfade ?? 0) + (gig.id === "rival" && stars >= 2 ? 3 : 1);
    }
    if (gig.id === "rival" && stars >= 2) save.flags[`beat-${save.map}`] = true;
    let earned = "";
    if (story && gig.first) {
      const tune = nextTune(save);
      if (tune) {
        save.songs.push(tune.id);
        earned = `NEW TUNE ${tune.title}`;
      }
    }
    if (earned) this.resultNote = earned;
    if (gig.first && story) {
      save.cleared.push(gig.id);
      this.pending = afterGig(gig.id, save, stars);
    } else if (gig.first && gig.id.startsWith("practice")) {
      save.cleared.push(gig.id);
      this.pending = afterGig(gig.id, save, stars);
    } else this.pending = null;
    writeSave(save);
    this.audio.fanfare(stars);
    this.emit();
    this.setMode("result");
  }

  private leaveResult() {
    const pending = this.pending;
    this.pending = null;
    if (pending) this.openDialog(pending);
    else this.setMode("world");
  }

  private updateCredits(dt: number, a: boolean) {
    this.creditY -= dt * (a ? 48 : 16);
    const lines = this.creditLines();
    if (this.creditY < -lines.length * 12 - 20 || (a && this.creditY < 40)) {
      if (this.save) {
        this.save.step = Math.max(this.save.step, 22);
        this.save.flags.endingPlayed = true;
        writeSave(this.save);
        this.warp("london", 9, 6);
      }
      this.setMode("world");
      this.toastMsg("THE NIGHT REMEMBERS");
    }
  }

  private creditLines() {
    const save = this.save;
    const league = save ? leagueOf(save).name : "BRONZE";
    const learned = save?.skills.map(skillName).join("  ") || "NONE YET";
    return [
      "JUMP UP",
      "",
      save?.flags.signed ? "MERIDIAN ENDING" : "WAVELENGTH ENDING",
      "",
      save?.flags.signed ? "YOU GOT IN." : "YOU BUILT THE ROOM.",
      save?.flags.signed ? "THE NIGHT GOT THINNER." : "PROMOTERS ASK YOU NOW.",
      "",
      `${save ? HEROES[save.hero].name : ""}`,
      `LEAGUE ${league}`,
      "",
      "SKILLS",
      learned,
      "",
      "LONDON TO THE WORLD",
      "AND BACK TO A LAPTOP",
      "",
      "THANK YOU FOR THE SET",
    ];
  }

  tapA() {
    this.forceA = true;
    this.audio.ensure();
  }

  tapB() {
    this.forceB = true;
  }

  tapStart() {
    this.forceStart = true;
    this.confirmMenu();
  }

  confirmMenu() {
    try {
      this.audio.ensure();
    } catch {
      /* sound must not block the menu */
    }
    if (this.mode === "title") {
      this.sel = 0;
      this.setMode(this.stored ? "file" : "hero");
      return;
    }
    if (this.mode === "world" || this.mode === "talk" || this.mode === "gig" || this.mode === "pause") {
      return;
    }
    try {
      this.activate(this.listItems());
    } catch (err) {
      console.error(err);
    }
  }

  choose(index: number) {
    this.choice = index;
    this.forceA = true;
    this.audio.ensure();
  }

  hud() {
    const save = this.save;
    let talk: {
      who: string;
      text: string;
      face: string | null;
      choices: string[];
      choice: number;
    } | null = null;
    if (this.mode === "talk" && this.dialog) {
      const dialog = this.dialog;
      const current = dialog.lines[this.line];
      if (current) {
        const face = current.face ?? null;
        const cols = face ? 17 : 23;
        const wrapped = wrap(current.text, cols);
        const chunks: string[][] = [];
        for (let i = 0; i < wrapped.length; i += 3) chunks.push(wrapped.slice(i, i + 3));
        const chunk = chunks[Math.min(this.page, Math.max(0, chunks.length - 1))] ?? [];
        let left = Math.floor(this.reveal);
        const shown: string[] = [];
        for (const line of chunk) {
          const cut = line.slice(0, Math.max(0, left));
          left -= line.length + 1;
          if (cut) shown.push(cut);
        }
        const atEnd = this.line === dialog.lines.length - 1 && this.page >= chunks.length - 1 && this.reveal > 4;
        talk = {
          who: current.who,
          text: shown.join(" "),
          face,
          choices: atEnd && dialog.choices ? dialog.choices.map((c) => c.label) : [],
          choice: this.choice,
        };
      }
    }
    let gigHud: {
      score: number;
      combo: number;
      crowd: number;
      popup: string;
      cue: string;
      hint: string;
      want: string;
      meter: number;
      demo: { xf: "blend" | "slam-a" | "slam-b" | null; marks: { deck: 0 | 1; band: number; stop: number; sweep?: boolean }[] } | null;
    } | null = null;
    if (this.gig && (this.mode === "gig" || this.mode === "pause")) {
      const run = this.gig;
      const next = run.cues.find((c) => !c.judged);
      const def = GIGS[run.id];
      const lead = def?.lead ?? 3;
      let hint = next ? (SKILLS.find((s) => s.id === next.type)?.hint ?? "") : "Let the last bar finish.";
      if (!this.audio.live) hint = "LOADING THE TUNES. THE SET STARTS WITH THE SONG.";
      else if (def?.coach && run.t < lead - 0.4) {
        const slice = Math.max(0.8, (lead - 0.4) / def.coach.length);
        const i = Math.min(def.coach.length - 1, Math.floor(run.t / slice));
        hint = def.coach[i];
      } else if (run.id === "practice-xf" && next?.type === "crossfade") {
        hint = "Slide to the MIDDLE and hold it while the bar fills.";
      }
      const span = run.id === "practice-xf" ? 6.5 : 2.4;
      const soon = next ? next.t - run.t : 99;
      const armed = this.audio.live && !!next && soon < span && soon > -0.9;
      const cellarMix = run.id === "cellar";
      gigHud = {
        score: run.score,
        combo: Math.max(1, run.combo),
        crowd: run.crowd,
        popup: run.popupT > 0 ? run.popup : "",
        cue: !this.audio.live ? "WAIT" : !next ? "LAST BARS" : cellarMix && armed ? "ONTO B" : run.t < lead - 0.4 && def?.coach ? "LISTEN" : skillName(next.type),
        hint: cellarMix && armed ? "Take the fader across to B. Do not stop in the middle." : hint,
        want: next && save?.skills.includes("crowdread") && !(def?.coach && run.t < lead) ? wantOf(next.type) : "",
        meter: !this.audio.live ? 0 : next ? Math.max(0, Math.min(1, 1 - soon / span)) : 1,
        demo: armed ? (cellarMix ? { xf: "slam-b" as const, marks: [] } : moveHint(next.type, next.incoming)) : null,
      };
    }
    return {
      mode: this.mode,
      map: save ? this.map().name : "",
      objective: save && this.mode === "world" ? `${objective(save)}  REPS ${powerOf(save)}` : "",
      play: save && this.mode === "world" ? this.playLabel() : "",
      toast: this.toastT > 0 ? this.toast : "",
      talk,
      gig: gigHud,
      practice: this.mode === "world" ? this.practiceLoads() : [],
    };
  }

  draw(ctx: CanvasRenderingContext2D) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#100e0c";
    ctx.fillRect(0, 0, w, h);
    const scene = this.mode === "world" || this.mode === "talk" || this.mode === "gig" || this.mode === "title";
    if (scene) {
      const sx = this.shake > 0 ? Math.round((Math.random() - 0.5) * this.shake * 2) : 0;
      ctx.save();
      ctx.translate(sx, 0);
      this.drawPerspective(ctx);
      ctx.restore();
      return;
    }
    this.paintUi(ctx, () => {
      if (this.mode === "title") this.drawTitle(ctx);
      else if (this.mode === "hero") this.drawHero(ctx);
      else if (this.mode === "prep") this.drawPrep(ctx);
      else if (this.mode === "result") this.drawResult(ctx);
      else if (this.mode === "credits") this.drawCredits(ctx);
      else this.drawListScreen(ctx);
      if (this.toastT > 0 && this.mode !== "title") {
        panel(ctx, 8, 4, 144, 16);
        drawText(ctx, this.toast.slice(0, 22), 14, 8, INK);
      }
    });
  }

  private paintUi(ctx: CanvasRenderingContext2D, draw: () => void) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const s = Math.min(w / GW, (h * 0.74) / GH);
    const oy = Math.max(6, (h * 0.7 - GH * s) / 2);
    ctx.save();
    ctx.translate((w - GW * s) / 2, oy);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.rect(0, 0, GW, GH);
    ctx.clip();
    draw();
    ctx.restore();
  }

  private drawTitle(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#100e0c";
    ctx.fillRect(0, 0, GW, GH);
    for (let y = 78; y < GH; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? "#2a241c" : "#1c1916";
      ctx.fillRect(0, y, GW, 3);
    }
    ctx.fillStyle = "#2c241c";
    ctx.fillRect(10, 52, 16, 26);
    ctx.fillRect(30, 42, 12, 36);
    ctx.fillRect(112, 46, 20, 32);
    ctx.fillRect(136, 56, 14, 22);
    ctx.fillStyle = "#efe8dc";
    ctx.fillRect(118, 52, 3, 4);
    ctx.fillRect(34, 48, 3, 3);
    drawText(ctx, "JUMP UP", 56, 16, PAPER);
    drawText(ctx, "DRUM AND BASS", 34, 30, PAPER2);
    if (Math.floor(this.blink * 2) % 2 === 0) drawText(ctx, "PRESS A", 56, 108, PAPER);
    drawText(ctx, "NO PAYWALL", 50, 128, PAPER2);
  }

  private drawHero(ctx: CanvasRenderingContext2D) {
    this.drawTitle(ctx);
    ctx.fillStyle = "#100e0c";
    ctx.fillRect(0, 0, GW, GH);
    drawText(ctx, "CHOOSE YOUR DJ", 28, 8, PAPER);
    const order: HeroId[] = ["aj", "ortizem", "voltrix"];
    order.forEach((id, i) => {
      const x = 18 + i * 48;
      const face = faceImage(id);
      if (face) ctx.drawImage(face, x, 28, 36, 36);
      else {
        ctx.fillStyle = PAPER;
        ctx.fillRect(x, 28, 36, 36);
      }
      if (id === this.heroPick) {
        ctx.strokeStyle = "#efe8dc";
        ctx.strokeRect(x - 2, 26, 40, 40);
      }
    });
    const hero = HEROES[this.heroPick];
    drawText(ctx, hero.name, 8, 72, PAPER);
    drawText(ctx, hero.style === "jumpup" ? "JUMP-UP" : hero.style === "liquid" ? "LIQUID" : "DANCEFLOOR", 8, 84, "#e8d44d");
    for (const [i, line] of wrap(hero.blurb, 26).entries()) drawText(ctx, line, 8, 98 + i * 10, PAPER2);
    drawText(ctx, "A CONFIRMS", 40, 132, PAPER);
  }

  private map(): GameMap {
    return MAPS[this.save?.map ?? "bedroom"] ?? MAPS.bedroom;
  }

  private feet() {
    const save = this.save;
    if (!save) return { x: 0, y: 0 };
    this.ensurePos();
    return { x: (this.px + 0.5) * TILE, y: (this.py + 1) * TILE };
  }

  private drawPerspective(ctx: CanvasRenderingContext2D) {
    const save = this.save;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const showcase = this.mode === "title" && !save;
    const map = showcase ? MAPS.london : save ? this.map() : MAPS.bedroom;
    const pal = PALS[map.pal as PalName];
    const skyHor = map.pal === "tokyo" || map.pal === "berlin" || map.night ? "#24180f" : "#d7c3a4";
    const indoor = map.tiles.every((row) => !/[.=,]/.test(row));
    ctx.fillStyle = indoor ? shadeHex(pal.floor, -0.35) : shadeHex(pal.grass2, -0.35);
    ctx.fillRect(0, 0, w, h);

    const feet = save ? this.feet() : { x: 9.5 * TILE, y: 11.5 * TILE };
    const tx = feet.x / TILE;
    const tz = feet.y / TILE;
    if (!this.focusReady || this.focusMap !== map.id) {
      this.focusX = tx;
      this.focusZ = tz;
      this.focusMap = map.id;
      this.focusReady = true;
    }
    this.focusX += (tx - this.focusX) * 0.16;
    this.focusZ += (tz - this.focusZ) * 0.16;

    const onGig = this.mode === "gig";
    const tilePx = Math.max(22, Math.min(w, h) * (onGig ? 0.16 : 0.105));
    const squash = 0.72;
    const lift = tilePx * 0.42;
    let bob = 0;
    if (onGig && this.gig && save) {
      const beat = (this.gig.t * trackById(save.crate[0]).bpm) / 60;
      bob = Math.sin(beat * Math.PI * 2) * 1.2;
    }
    const originX = w * 0.5;
    const originY = h * (onGig ? 0.46 : 0.52) + bob;
    const near = 0.18;
    type V3 = { x: number; y: number; z: number };
    const viewOf = (wx: number, wy: number, wz: number): V3 => ({
      x: originX + (wx - this.focusX) * tilePx,
      y: originY + (wz - this.focusZ) * tilePx * squash - wy * lift,
      z: 5,
    });
    const toScreen = (v: V3) => ({ x: v.x, y: v.y });
    const clip = (verts: V3[]) => {
      const out: V3[] = [];
      for (let i = 0; i < verts.length; i++) {
        const a = verts[i];
        const b = verts[(i + 1) % verts.length];
        const aIn = a.z >= near;
        const bIn = b.z >= near;
        if (aIn && bIn) out.push(b);
        else if (aIn !== bIn) {
          const t = (near - a.z) / (b.z - a.z);
          out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: near });
          if (bIn) out.push(b);
        }
      }
      return out;
    };
    const poly = (pts: [number, number, number][], color: string) => {
      const clipped = clip(pts.map(([x, y, z]) => viewOf(x, y, z)));
      if (clipped.length < 3) return;
      ctx.fillStyle = color;
      ctx.beginPath();
      clipped.forEach((v, i) => {
        const p = toScreen(v);
        if (i === 0) ctx.moveTo(p.x | 0, p.y | 0);
        else ctx.lineTo(p.x | 0, p.y | 0);
      });
      ctx.closePath();
      ctx.fill();
    };
    const project = (wx: number, wy: number, wz: number) => {
      const v = viewOf(wx, wy, wz);
      return { x: v.x, y: v.y, z: this.focusZ - wz };
    };
    const fog = (hex: string, z: number) => mixHex(hex, skyHor, Math.max(0, Math.min(0.15, (z - 8) / 18)));

    type Item = { z: number; draw: () => void };
    const items: Item[] = [];
    const rows = map.tiles.length;
    const cols = map.tiles[0].length;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const dist = Math.hypot(x + 0.5 - this.focusX, y + 0.5 - this.focusZ);
        if (dist > 11) continue;
        const ch = map.tiles[y][x];
        this.drawFloor(poly, fog, pal, ch, x, y, dist);
        if (ch === "." || ch === "=" || ch === "," || ch === "w" || ch === "s") continue;
        const blocksView = "#nTD".includes(ch) && y >= tz - 0.2 && y - tz < 2.4 && Math.abs(x + 0.5 - tx) < 2.4;
        items.push({
          z: -(y + 1),
          draw: () => {
            if (blocksView) ctx.globalAlpha = 0.32;
            if (ch === "T") this.drawTree(ctx, project, pal, x, y);
            else this.drawProp(poly, fog, pal, ch, x, y, dist);
            ctx.globalAlpha = 1;
          },
        });
      }
    }
    const showHero = !!save || showcase;
    if (showHero) {
      for (const npc of map.npcs) {
        if (Math.hypot(npc.x + 0.5 - this.focusX, npc.y + 0.55 - this.focusZ) > 11) continue;
        items.push({
          z: -(npc.y + 0.55) - 0.2,
          draw: () => this.drawBillboard(ctx, project, npc.x + 0.5, npc.y + 0.55, this.npcHero(npc.who), 0, 0, npc.who),
        });
      }
      items.push({
        z: -(tz + 0.02),
        draw: () =>
          this.drawBillboard(
            ctx,
            project,
            tx,
            tz,
            save ? save.hero : "aj",
            save ? this.dir : 3,
            this.moving || showcase ? Math.floor(this.anim + this.time * 3) : 0,
          ),
      });
    }
    for (const spot of map.spots) {
      if (Math.hypot(spot.x + 0.5 - this.focusX, spot.y + 0.5 - this.focusZ) > 11) continue;
      items.push({
        z: -(spot.y + 0.5),
        draw: () => this.drawPrism(poly, fog, spot.x + 0.28, spot.y + 0.32, 0, 0.42, 0.28, 0.42, pal.accent, 4),
      });
    }
    if (onGig && !this.gig?.id.startsWith("practice") && !this.gig?.id.startsWith("jam")) {
      const aheadY = Math.floor(tz) - 1;
      const ahead = tileAt(map, Math.floor(tx), aheadY);
      if (ahead !== "K" && ahead !== "B") {
        items.push({
          z: -(tz - 1.2),
          draw: () => this.drawLaptop(poly, fog, pal, tx - 0.55, tz - 1.55, 4),
        });
      }
      const crowd = [
        { x: -1.35, z: 0.15, who: "nia" },
        { x: 1.35, z: 0.15, who: "kes" },
        { x: -0.85, z: 1.15, who: "mara" },
        { x: 0.85, z: 1.15, who: "coach" },
        { x: 0, z: 1.55, who: "ria" },
      ];
      for (const fan of crowd) {
        items.push({
          z: -(tz + fan.z),
          draw: () => this.drawBillboard(ctx, project, tx + fan.x, tz + fan.z, "npc", 3, 0, fan.who),
        });
      }
    }
    items.sort((a, b) => b.z - a.z);
    for (const item of items) item.draw();

    if (save) {
      for (const npc of map.npcs) {
        if (!attention(npc.who, save)) continue;
        const mark = project(npc.x + 0.5, 2.15, npc.y + 0.4);
        if (!mark) continue;
        drawText(ctx, "!", mark.x - 2, mark.y + (Math.floor(this.time * 3) % 2), PAPER);
      }
      if (this.mode === "world" && map.deck) {
        const mark = project(map.deck.x + 0.5, 1.7, map.deck.y + 0.2);
        if (mark) drawText(ctx, "LAPTOP", mark.x - 16, mark.y, PAPER);
      }
      if (this.mode === "world" && save) {
        const hint = this.actionHint();
        if (hint) {
          const tag = project(hint.x, 1.9, hint.z);
          if (tag) drawText(ctx, hint.label, tag.x - 18, tag.y, "#e8d44d");
        }
        for (const spot of map.spots) {
          if (Math.abs(spot.x - save.x) + Math.abs(spot.y - save.y) > 6) continue;
          const mark = project(spot.x + 0.5, 1.35, spot.y + 0.25);
          if (mark) drawText(ctx, "BUSK", mark.x - 10, mark.y, PAPER);
        }
        for (const venue of map.venues) {
          const gig = GIGS[venue.gig];
          if (!gig) continue;
          const hot = this.markedGig() === venue.gig;
          const mark = project(venue.x + 0.5, hot ? 2.3 : 1.7, venue.y + 0.15);
          if (!mark) continue;
          const bob = hot ? Math.sin(this.time * 5) * 5 : 0;
          drawText(ctx, (hot ? "HERE " : "") + gig.name, mark.x - 36, mark.y + bob, hot ? "#e8d44d" : PAPER);
        }
      }
    }
  }

  private drawFloor(
    poly: (pts: [number, number, number][], color: string) => void,
    fog: (hex: string, z: number) => string,
    pal: Palette,
    ch: string,
    x: number,
    y: number,
    depth: number,
  ) {
    let floor = pal.grass;
    if (ch === "=") floor = pal.path;
    else if (ch === "w" || ch === "B" || ch === "c" || ch === "D" || ch === "K") floor = pal.floor;
    else if (ch === "s") floor = pal.sand;
    else if (ch === ",") floor = shadeHex(pal.grass, 0.06);
    else if (ch === "#" || ch === "n") floor = shadeHex(pal.grass, -0.08);
    poly(
      [
        [x, 0, y],
        [x + 1, 0, y],
        [x + 1, 0, y + 1],
        [x, 0, y + 1],
      ],
      fog(floor, depth),
    );
  }

  private drawProp(
    poly: (pts: [number, number, number][], color: string) => void,
    fog: (hex: string, z: number) => string,
    pal: Palette,
    ch: string,
    x: number,
    y: number,
    depth: number,
  ) {
    if (ch === "#" || ch === "n") {
      const kind = (x * 5 + y * 3) % 6;
      const wall = ch === "n" ? pal.accent : shadeHex(pal.wall, kind % 2 ? 0.08 : -0.1);
      const roof = ch === "n" ? shadeHex(pal.accent, -0.3) : pal.wallDark;
      const win = kind % 3 === 0 ? "#efe8dc" : "#e8d44d";
      if (kind === 0) {
        this.drawPrism(poly, fog, x + 0.08, y + 0.16, 0, 0.84, 0.62, 0.62, wall, depth);
        this.drawPrism(poly, fog, x + 0.02, y + 0.08, 0.62, 0.96, 0.78, 0.16, roof, depth);
        this.drawPrism(poly, fog, x + 0.22, y + 0.7, 0.22, 0.16, 0.06, 0.16, win, depth);
        this.drawPrism(poly, fog, x + 0.58, y + 0.7, 0.22, 0.16, 0.06, 0.16, win, depth);
      } else if (kind === 1) {
        this.drawPrism(poly, fog, x + 0.04, y + 0.28, 0, 0.92, 0.58, 0.32, wall, depth);
        this.drawPrism(poly, fog, x + 0.02, y + 0.22, 0.32, 0.96, 0.16, 0.08, pal.accent, depth);
        this.drawPrism(poly, fog, x + 0.18, y + 0.72, 0.12, 0.28, 0.06, 0.14, win, depth);
        this.drawPrism(poly, fog, x + 0.54, y + 0.72, 0.12, 0.28, 0.06, 0.14, win, depth);
      } else if (kind === 2) {
        this.drawPrism(poly, fog, x + 0.28, y + 0.22, 0, 0.44, 0.5, 0.98, wall, depth);
        this.drawPrism(poly, fog, x + 0.22, y + 0.16, 0.98, 0.56, 0.62, 0.1, roof, depth);
        this.drawPrism(poly, fog, x + 0.4, y + 0.66, 0.28, 0.16, 0.05, 0.14, win, depth);
        this.drawPrism(poly, fog, x + 0.4, y + 0.66, 0.58, 0.16, 0.05, 0.14, win, depth);
      } else if (kind === 3) {
        this.drawPrism(poly, fog, x + 0.02, y + 0.1, 0, 0.96, 0.78, 0.4, shadeHex(wall, -0.05), depth);
        this.drawPrism(poly, fog, x + 0.08, y + 0.16, 0.4, 0.84, 0.66, 0.08, roof, depth);
        this.drawPrism(poly, fog, x + 0.16, y + 0.74, 0.16, 0.22, 0.05, 0.12, "#c8d0d8", depth);
        this.drawPrism(poly, fog, x + 0.46, y + 0.74, 0.16, 0.34, 0.05, 0.12, "#c8d0d8", depth);
      } else if (kind === 4) {
        this.drawPrism(poly, fog, x + 0.06, y + 0.12, 0, 0.88, 0.7, 0.36, wall, depth);
        this.drawPrism(poly, fog, x + 0.2, y + 0.2, 0.36, 0.5, 0.48, 0.34, shadeHex(wall, 0.12), depth);
        this.drawPrism(poly, fog, x + 0.16, y + 0.28, 0.7, 0.28, 0.32, 0.12, roof, depth);
        this.drawPrism(poly, fog, x + 0.3, y + 0.62, 0.16, 0.16, 0.05, 0.12, win, depth);
      } else {
        this.drawPrism(poly, fog, x + 0.1, y + 0.18, 0, 0.72, 0.58, 0.5, wall, depth);
        this.drawPrism(poly, fog, x + 0.04, y + 0.1, 0.5, 0.84, 0.72, 0.18, roof, depth);
        this.drawPrism(poly, fog, x + 0.62, y + 0.22, 0.68, 0.16, 0.16, 0.22, shadeHex(roof, -0.15), depth);
        this.drawPrism(poly, fog, x + 0.24, y + 0.68, 0.18, 0.18, 0.05, 0.16, win, depth);
      }
      return;
    }
    if (ch === "D") {
      this.drawBox(poly, fog, x + 0.08, y + 0.2, 0, 0.2, 0.55, pal.wall, depth);
      this.drawBox(poly, fog, x + 0.72, y + 0.2, 0, 0.2, 0.55, pal.wall, depth);
      this.drawBox(poly, fog, x + 0.16, y + 0.16, 0.5, 0.68, 0.1, pal.wallDark, depth);
      return;
    }
    if (ch === "B" || ch === "K") {
      this.drawLaptop(poly, fog, pal, x, y, depth);
      return;
    }
    if (ch === "c") {
      this.drawBox(poly, fog, x + 0.14, y + 0.22, 0, 0.72, 0.22, pal.wallDark, depth);
      this.drawBox(poly, fog, x + 0.3, y + 0.36, 0.22, 0.22, 0.1, pal.accent, depth);
    }
  }

  private drawTree(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => { x: number; y: number; z: number } | null,
    pal: Palette,
    x: number,
    y: number,
  ) {
    const foot = project(x + 0.5, 0, y + 0.62);
    const crown = project(x + 0.5, 0.9, y + 0.4);
    if (!foot || !crown) return;
    const r = Math.max(7, Math.abs(foot.y - crown.y));
    ctx.fillStyle = pal.tree;
    ctx.fillRect(foot.x - 2, crown.y, 4, Math.max(4, foot.y - crown.y));
    ctx.fillStyle = pal.leaf;
    ctx.beginPath();
    ctx.ellipse(crown.x, crown.y, r * 0.9, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = shadeHex(pal.leaf, 0.18);
    ctx.beginPath();
    ctx.ellipse(crown.x - r * 0.22, crown.y - r * 0.12, r * 0.38, r * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawLaptop(
    poly: (pts: [number, number, number][], color: string) => void,
    fog: (hex: string, z: number) => string,
    pal: Palette,
    x: number,
    z: number,
    depth: number,
  ) {
    this.drawPrism(poly, fog, x + 0.08, z + 0.46, 0.16, 0.84, 0.4, 0.08, "#2a241e", depth);
    this.drawPrism(poly, fog, x + 0.16, z + 0.54, 0.24, 0.68, 0.24, 0.03, "#1a1614", depth);
    this.drawPrism(poly, fog, x + 0.14, z + 0.28, 0.24, 0.72, 0.06, 0.58, "#161311", depth);
    this.drawPrism(poly, fog, x + 0.2, z + 0.3, 0.34, 0.6, 0.04, 0.4, pal.accent, depth);
  }

  private drawPrism(
    poly: (pts: [number, number, number][], color: string) => void,
    fog: (hex: string, z: number) => string,
    x: number,
    z: number,
    base: number,
    sx: number,
    sz: number,
    height: number,
    color: string,
    depth: number,
  ) {
    const x1 = x + sx;
    const z1 = z + sz;
    const y1 = base + height;
    const top = fog(shadeHex(color, 0.22), depth);
    const south = fog(color, depth);
    const side = fog(shadeHex(color, -0.28), depth);
    poly(
      [
        [x, base, z1],
        [x1, base, z1],
        [x1, y1, z1],
        [x, y1, z1],
      ],
      south,
    );
    poly(
      [
        [x1, base, z1],
        [x1, base, z],
        [x1, y1, z],
        [x1, y1, z1],
      ],
      side,
    );
    poly(
      [
        [x, base, z],
        [x, base, z1],
        [x, y1, z1],
        [x, y1, z],
      ],
      side,
    );
    poly(
      [
        [x, y1, z],
        [x1, y1, z],
        [x1, y1, z1],
        [x, y1, z1],
      ],
      top,
    );
  }

  private drawDecks(
    poly: (pts: [number, number, number][], color: string) => void,
    fog: (hex: string, z: number) => string,
    pal: Palette,
    x: number,
    z: number,
    depth: number,
  ) {
    this.drawBox(poly, fog, x + 0.06, z + 0.16, 0, 0.88, 0.42, pal.wallDark, depth);
    this.drawBox(poly, fog, x + 0.14, z + 0.28, 0.42, 0.24, 0.05, "#141414", depth);
    this.drawBox(poly, fog, x + 0.18, z + 0.32, 0.47, 0.14, 0.03, pal.accent, depth);
    this.drawBox(poly, fog, x + 0.6, z + 0.28, 0.42, 0.24, 0.05, "#141414", depth);
    this.drawBox(poly, fog, x + 0.64, z + 0.32, 0.47, 0.14, 0.03, pal.door, depth);
    this.drawBox(poly, fog, x + 0.4, z + 0.24, 0.42, 0.16, 0.14, "#241c18", depth);
  }

  private drawBox(
    poly: (pts: [number, number, number][], color: string) => void,
    fog: (hex: string, z: number) => string,
    x: number,
    z: number,
    base: number,
    sizeX: number,
    height: number,
    color: string,
    depth: number,
  ) {
    const x1 = x + sizeX;
    const z1 = z + sizeX;
    const y1 = base + height;
    const top = fog(shadeHex(color, 0.22), depth);
    const south = fog(color, depth);
    const side = fog(shadeHex(color, -0.28), depth);
    poly(
      [
        [x, base, z1],
        [x1, base, z1],
        [x1, y1, z1],
        [x, y1, z1],
      ],
      south,
    );
    poly(
      [
        [x1, base, z1],
        [x1, base, z],
        [x1, y1, z],
        [x1, y1, z1],
      ],
      side,
    );
    poly(
      [
        [x, base, z],
        [x, base, z1],
        [x, y1, z1],
        [x, y1, z],
      ],
      side,
    );
    poly(
      [
        [x, y1, z],
        [x1, y1, z],
        [x1, y1, z1],
        [x, y1, z1],
      ],
      top,
    );
  }

  private drawBillboard(
    ctx: CanvasRenderingContext2D,
    project: (x: number, y: number, z: number) => { x: number; y: number; z: number } | null,
    x: number,
    z: number,
    who: HeroId | "npc",
    dir: number,
    frame: number,
    colorKey = "",
  ) {
    const feet = project(x, 0, z);
    const head = project(x, 1.55, z);
    if (!feet || !head) return;
    const bh = Math.max(12, Math.abs(feet.y - head.y));
    const footY = feet.y;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(feet.x - bh * 0.22, footY - 2, bh * 0.44, 3);
    if (who !== "npc") {
      const img = walkFrame(who, dir, frame);
      if (img) {
        const imgH = bh * (32 / 27);
        const imgW = imgH * (24 / 32);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, feet.x - imgW / 2, footY - bh * (30 / 27), imgW, imgH);
        return;
      }
    }
    const fit = this.fitFor(colorKey || (who === "npc" ? "nia" : who));
    this.drawDrip(ctx, feet.x - bh * 0.34, footY - bh, bh * 0.68, bh, fit);
  }

  private fitFor(who: string) {
    const named: Record<string, { skin: string; hair: string; top: string; legs: string; shoes: string; trim: string; look: number; hat: number; extra: number }> = {
      nia: { skin: "#8d5a3c", hair: "#1a120c", top: "#1c1c22", legs: "#2a2a32", shoes: "#111114", trim: "#c8a24a", look: 1, hat: 1, extra: 1 },
      kes: { skin: "#6b422c", hair: "#1a120c", top: "#e07a32", legs: "#3a342c", shoes: "#1a120c", trim: "#2a241c", look: 2, hat: 2, extra: 0 },
      mara: { skin: "#a56b45", hair: "#d8d8e0", top: "#3a3a78", legs: "#22223a", shoes: "#111114", trim: "#efe8dc", look: 3, hat: 0, extra: 2 },
      sable: { skin: "#e0c0a8", hair: "#1a1a1a", top: "#f2efe6", legs: "#d8d2c6", shoes: "#111114", trim: "#c8c2b6", look: 4, hat: 0, extra: 2 },
      hex: { skin: "#d8c0a8", hair: "#202028", top: "#141418", legs: "#101014", shoes: "#0c0c10", trim: "#3de0ff", look: 1, hat: 3, extra: 0 },
      riot: { skin: "#c48a58", hair: "#f0e2a0", top: "#f0c020", legs: "#1a1a1a", shoes: "#c42828", trim: "#1a1a1a", look: 0, hat: 1, extra: 1 },
      coach: { skin: "#c4845a", hair: "#3a2418", top: "#1f4a86", legs: "#1f4a86", shoes: "#efe8dc", trim: "#efe8dc", look: 5, hat: 1, extra: 0 },
      station: { skin: "#8d5a3c", hair: "#202028", top: "#243044", legs: "#1a2030", shoes: "#111114", trim: "#e8d44d", look: 3, hat: 1, extra: 0 },
      pera: { skin: "#d2a878", hair: "#1a120c", top: "#c4483a", legs: "#f2efe6", shoes: "#1a120c", trim: "#f2efe6", look: 0, hat: 0, extra: 1 },
      tech: { skin: "#d8c0a8", hair: "#101820", top: "#163028", legs: "#101820", shoes: "#101820", trim: "#7ec8ff", look: 2, hat: 2, extra: 2 },
      sol: { skin: "#c4845a", hair: "#c8a050", top: "#f2efe6", legs: "#d8c090", shoes: "#c46a4a", trim: "#e07a32", look: 0, hat: 0, extra: 0 },
      elder: { skin: "#8d5a3c", hair: "#d8d8e0", top: "#6a4030", legs: "#3a2418", shoes: "#1a120c", trim: "#c8a24a", look: 4, hat: 0, extra: 0 },
      rook: { skin: "#a56b45", hair: "#1a120c", top: "#2f6a45", legs: "#1a120c", shoes: "#1a120c", trim: "#efe8dc", look: 2, hat: 1, extra: 3 },
      booker: { skin: "#e0c0a8", hair: "#4a2818", top: "#5a3068", legs: "#241428", shoes: "#111114", trim: "#e8d44d", look: 3, hat: 0, extra: 1 },
    };
    if (named[who]) return named[who];
    const n = who.startsWith("local:") ? Number(who.split(":")[2] ?? "0") : who.length * 3;
    const tops = ["#2f6a45", "#3a3a78", "#a33a3a", "#2a5a78", "#6a4a20", "#5a3068", "#c46a4a", "#1a1a1a"];
    const legs = ["#1a120c", "#22223a", "#3a342c", "#1a2030", "#243028", "#101014", "#d8d2c6", "#2a241c"];
    const hairs = ["#1a120c", "#d8d8e0", "#4a2818", "#202028", "#c8a050", "#101820"];
    const skins = ["#8d5a3c", "#c4845a", "#6b422c", "#e0c0a8", "#a56b45", "#d2a878"];
    const looks = [0, 1, 2, 3, 4, 5, 1, 2];
    const hats = [0, 1, 2, 3, 1, 0, 4, 2];
    const extras = [0, 1, 0, 2, 3, 1, 0, 2];
    return {
      skin: skins[n % skins.length],
      hair: hairs[(n * 2) % hairs.length],
      top: tops[n % tops.length],
      legs: legs[(n * 3) % legs.length],
      shoes: n % 2 === 0 ? "#111114" : "#efe8dc",
      trim: n % 3 === 0 ? "#e8d44d" : "#efe8dc",
      look: looks[n % looks.length],
      hat: hats[n % hats.length],
      extra: extras[n % extras.length],
    };
  }

  private drawDrip(
    ctx: CanvasRenderingContext2D,
    left: number,
    top: number,
    bw: number,
    bh: number,
    fit: { skin: string; hair: string; top: string; legs: string; shoes: string; trim: string; look: number; hat: number; extra: number },
  ) {
    const px = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(left + bw * x, top + bh * y, Math.max(1, bw * w), Math.max(1, bh * h));
    };
    const coat = fit.look === 4;
    const legTop = coat ? 0.74 : 0.66;
    px(0.3, legTop, 0.15, 0.92 - legTop, fit.legs);
    px(0.55, legTop, 0.15, 0.92 - legTop, fit.legs);
    if (fit.look === 5) {
      px(0.3, legTop, 0.04, 0.92 - legTop, fit.trim);
      px(0.66, legTop, 0.04, 0.92 - legTop, fit.trim);
    }
    px(0.28, 0.9, 0.18, 0.08, fit.shoes);
    px(0.54, 0.9, 0.18, 0.08, fit.shoes);
    px(0.2, 0.36, 0.6, legTop - 0.34, fit.top);
    if (fit.look === 1 || fit.hat === 3) {
      px(0.16, 0.32, 0.12, 0.18, fit.top);
      px(0.72, 0.32, 0.12, 0.18, fit.top);
      px(0.34, 0.52, 0.32, 0.1, fit.trim);
    } else if (fit.look === 2) {
      px(0.47, 0.38, 0.06, legTop - 0.42, fit.trim);
      px(0.22, 0.38, 0.14, 0.14, fit.trim);
      px(0.64, 0.38, 0.14, 0.14, fit.trim);
    } else if (fit.look === 3) {
      px(0.26, 0.4, 0.48, 0.2, fit.trim);
    } else if (fit.look === 4) {
      px(0.16, 0.36, 0.08, legTop - 0.34, fit.trim);
      px(0.76, 0.36, 0.08, legTop - 0.34, fit.trim);
    } else if (fit.look === 5) {
      px(0.2, 0.4, 0.07, 0.18, fit.trim);
      px(0.73, 0.4, 0.07, 0.18, fit.trim);
    }
    px(0.32, 0.16, 0.36, 0.2, fit.skin);
    if (fit.hat !== 3) px(0.28, 0.08, 0.44, 0.12, fit.hair);
    if (fit.hat === 1) {
      px(0.26, 0.06, 0.48, 0.08, fit.trim);
      px(0.64, 0.12, 0.2, 0.04, fit.trim);
    } else if (fit.hat === 2) {
      px(0.26, 0.02, 0.48, 0.14, fit.trim);
    } else if (fit.hat === 4) {
      px(0.38, 0.0, 0.16, 0.1, fit.hair);
    }
    if (fit.extra === 1) px(0.4, 0.4, 0.2, 0.05, "#e8d44d");
    if (fit.extra === 2) {
      px(0.32, 0.22, 0.14, 0.045, "#141418");
      px(0.54, 0.22, 0.14, 0.045, "#141418");
    }
    if (fit.extra === 3) px(0.74, 0.4, 0.16, 0.24, fit.trim);
  }

  private actionHint(): { label: string; x: number; z: number } | null {
    const save = this.save;
    if (!save || this.mode !== "world") return null;
    const map = MAPS[save.map];
    const { x, y } = this.here();
    const aheadX = x + DX[this.dir];
    const aheadY = y + DY[this.dir];
    const facing = map.npcs.find((n) => n.x === aheadX && n.y === aheadY);
    const named =
      facing && !facing.who.startsWith("local:")
        ? facing
        : map.npcs.find((n) => !n.who.startsWith("local:") && Math.abs(n.x - x) + Math.abs(n.y - y) <= 1);
    const spot =
      map.spots.find((s) => s.x === x && s.y === y) ?? map.spots.find((s) => s.x === aheadX && s.y === aheadY);
    if (named && !spot) return { label: `A ${this.npcLabel(named.who)}`, x: named.x + 0.5, z: named.y + 0.35 };
    if (spot) return { label: "A BUSK", x: spot.x + 0.5, z: spot.y + 0.25 };
    if (tileAt(map, aheadX, aheadY) === "K" || tileAt(map, aheadX, aheadY) === "B" || this.besideLaptop()) {
      return { label: "A DECKS", x: map.deck.x + 0.5, z: map.deck.y + 0.2 };
    }
    const door =
      map.venues.find((v) => v.x === aheadX && v.y === aheadY) ?? map.venues.find((v) => v.x === x && v.y === y);
    if (door) return { label: "A DOOR", x: door.x + 0.5, z: door.y + 0.2 };
    if (facing) return { label: `A ${this.npcLabel(facing.who)}`, x: facing.x + 0.5, z: facing.y + 0.35 };
    return null;
  }

  private npcLabel(who: string) {
    if (!this.save) return who.slice(0, 10).toUpperCase();
    if (who === "rival-a") return HEROES[otherHeroes(this.save.hero)[0]].name.toUpperCase();
    if (who === "rival-b") return HEROES[otherHeroes(this.save.hero)[1]].name.toUpperCase();
    if (who.startsWith("local:")) return "LOCAL";
    return who.slice(0, 8).toUpperCase();
  }

  private npcHero(who: string): HeroId | "npc" {
    if (!this.save) return "npc";
    if (who === "rival-a") return otherHeroes(this.save.hero)[0];
    if (who === "rival-b") return otherHeroes(this.save.hero)[1];
    return "npc";
  }


  private drawListScreen(ctx: CanvasRenderingContext2D) {
    const save = this.save;
    const items = this.listItems();
    ctx.fillStyle = "#141210";
    ctx.fillRect(0, 0, GW, GH);
    const titles: Partial<Record<Mode, string>> = {
      file: "SAVE FILE",
      pick: "PICK A TUNE",
      confirm: "OVERWRITE?",
      voice: "VOLTRIX",
      menu: "PAUSE",
      shop: `SHOP ${save?.points ?? 0} PTS`,
      crate: "YOUR CRATE",
      travel: "WHERE NEXT",
      arenas: "ARENAS",
      skills: "SKILLS",
      codex: "CODEX",
      status: "STATUS",
      pause: "SET PAUSED",
    };
    drawText(ctx, titles[this.mode] ?? "", 8, 6, PAPER);
    if (this.mode === "status" && save) {
      const lines = [
        HEROES[save.hero].name,
        HEROES[save.hero].passive,
        `LEAGUE ${leagueOf(save).name}`,
        `POINTS ${save.points}`,
        `GIGS ${save.cleared.length}`,
        objective(save),
      ];
      lines.forEach((line, i) => {
        for (const [j, bit] of wrap(line, 24).entries()) drawText(ctx, bit, 8, 24 + (i * 2 + j) * 9, PAPER);
      });
      return;
    }
    if (this.mode === "codex" && save) {
      const itemsKnown = SKILLS.filter((s) => save.codex.includes(s.id));
      const skill = itemsKnown[this.sel];
      if (!skill) {
        drawText(ctx, "LEARN A SKILL", 8, 30, PAPER);
        return;
      }
      drawText(ctx, skill.name, 8, 22, "#e8d44d");
      wrap(skill.codex, 24).forEach((line, i) => drawText(ctx, line, 8, 38 + i * 10, PAPER));
      return;
    }
    if (this.mode === "skills" && save) {
      const skill = SKILLS[this.sel];
      if (!skill) return;
      const owned = save.skills.includes(skill.id);
      drawText(ctx, skill.name, 8, 22, owned ? "#e8d44d" : PAPER2);
      const body = owned
        ? `RANK ${rankOf(save.xp[skill.id] ?? 0)}  XP ${save.xp[skill.id] ?? 0}. ${skill.hint}`
        : `LOCKED. ${skill.learn}. ${skill.hint}`;
      wrap(body, 24).forEach((line, i) => drawText(ctx, line, 8, 40 + i * 10, PAPER));
      return;
    }
    if (this.mode === "crate" && save) {
      drawText(ctx, `A ${trackById(save.crate[0]).title}`, 8, 36, PAPER);
      drawText(ctx, `B ${trackById(save.crate[1]).title}`, 8, 56, PAPER);
      drawText(ctx, "LEFT RIGHT CHANGE", 8, 90, PAPER2);
      drawText(ctx, "B BACK", 8, 110, PAPER2);
      return;
    }
    if (this.mode === "voice") {
      wrap("Stage look stays. Pronouns are yours.", 24).forEach((line, i) => drawText(ctx, line, 8, 20 + i * 10, PAPER2));
    }
    const start = Math.max(0, Math.min(this.sel - 5, Math.max(0, items.length - 8)));
    items.slice(start, start + 8).forEach((item, i) => {
      const index = start + i;
      const y = 28 + i * 12;
      drawText(ctx, `${index === this.sel ? ">" : " "}${item.label}`.slice(0, 24), 8, y, index === this.sel ? "#e8d44d" : PAPER);
    });
  }

  private drawPrep(ctx: CanvasRenderingContext2D) {
    const save = this.save;
    const gig = GIGS[this.pendingGig];
    ctx.fillStyle = "#141210";
    ctx.fillRect(0, 0, GW, GH);
    if (!save || !gig) return;
    drawText(ctx, gig.name.slice(0, 24), 8, 8, PAPER);
    wrap(gig.blurb, 24).forEach((line, i) => drawText(ctx, line, 8, 24 + i * 10, PAPER2));
    drawText(ctx, `A ${trackById(save.crate[0]).title}`, 8, 70, PAPER);
    drawText(ctx, `B ${trackById(save.crate[1]).title}`, 8, 84, PAPER);
    drawText(ctx, gig.id === "cellar" ? "REAL TUNES ON THE DECKS" : "ARROWS CHANGE TUNES", 8, 104, PAPER2);
    drawText(ctx, "A STARTS THE SET", 8, 120, "#e8d44d");
  }

  private drawGig(ctx: CanvasRenderingContext2D) {
    const gig = this.gig;
    const save = this.save;
    if (!gig || !save) return;
    const beat = (gig.t * trackById(save.crate[0]).bpm) / 60;
    const flash = beat % 1 < 0.12;
    ctx.fillStyle = flash ? "#163018" : "#0c160e";
    ctx.fillRect(0, 0, GW, GH);
    ctx.fillStyle = flash ? "#e8d44d" : "#9bbc0f";
    for (let i = 0; i < 10; i++) {
      const h = 4 + ((Math.sin(beat * 4 + i) + 1) * 8);
      ctx.fillRect(8 + i * 6, 28 - h, 4, h);
      const h2 = 4 + ((Math.cos(beat * 4 + i) + 1) * 8);
      ctx.fillStyle = "#7ec8ff";
      ctx.fillRect(100 + i * 5, 28 - h2, 4, h2);
      ctx.fillStyle = flash ? "#e8d44d" : "#9bbc0f";
    }
    drawText(ctx, "A", 8, 32, PAPER);
    drawText(ctx, "B", 140, 32, "#7ec8ff");
    const barNow = Math.floor(gig.t / (240 / gig.bpm));
    const onCue = gig.cues.some((c) => Math.floor(c.t / (240 / gig.bpm)) === barNow);
    if (!onCue) drawText(ctx, "RIDE", 64, 32, PAPER2);
    const next = gig.cues.find((c) => !c.judged);
    if (next) {
      const u = 1 - (next.t - gig.t + 0.2) / 2.4;
      drawText(ctx, skillName(next.type).slice(0, 16), 8, 46, "#e8d44d");
      ctx.fillStyle = "#0f380f";
      ctx.fillRect(8, 58, 144, 8);
      ctx.fillStyle = "#306230";
      ctx.fillRect(64, 58, 28, 8);
      const marker = Math.max(8, Math.min(148, 8 + u * 144));
      ctx.fillStyle = "#f4f4f4";
      ctx.fillRect(marker, 56, 2, 12);
      const hint = SKILLS.find((s) => s.id === next.type)?.hint ?? "";
      wrap(hint, 26).slice(0, 2).forEach((line, i) => drawText(ctx, line, 6, 72 + i * 10, PAPER));
      if (save.skills.includes("crowdread")) drawText(ctx, `WANT ${wantOf(next.type)}`, 8, 96, "#e8d44d");
    } else drawText(ctx, "LAST BARS", 44, 70, PAPER);
    if (gig.popupT > 0) drawText(ctx, gig.popup, 44, 108, gig.popup === "MISSED" || gig.popup === "MUD" ? "#ffb0b0" : "#e8d44d");
    drawText(ctx, `SCORE ${gig.score}`, 6, 122, PAPER);
    drawText(ctx, `X${Math.max(1, gig.combo)}`, 108, 122, PAPER);
    ctx.fillStyle = "#0f380f";
    ctx.fillRect(6, 134, 100, 6);
    ctx.fillStyle = gig.crowd > 30 ? "#9bbc0f" : "#d24a3a";
    ctx.fillRect(6, 134, gig.crowd, 6);
    drawText(ctx, "CROWD", 110, 132, PAPER2);
  }

  private drawResult(ctx: CanvasRenderingContext2D) {
    const gig = this.gig;
    const save = this.save;
    ctx.fillStyle = "#141210";
    ctx.fillRect(0, 0, GW, GH);
    if (!gig || !save) return;
    const def = GIGS[gig.id];
    drawText(ctx, def.name.slice(0, 22), 8, 10, PAPER);
    drawText(ctx, "STAR".padEnd(0) + "*".repeat(this.resultStars), 8, 28, "#e8d44d");
    drawText(ctx, `${this.resultStars} OF 3`, 8, 42, "#e8d44d");
    const base = gig.cues.length * 100;
    drawText(ctx, `SCORE ${gig.score}`, 8, 60, PAPER);
    drawText(ctx, `2 STARS AT ${Math.round(base * 0.62)}`, 8, 76, PAPER2);
    drawText(ctx, `3 STARS AT ${Math.round(base * 1.05)}`, 8, 88, PAPER2);
    const read = gig.bars ? Math.round((100 * gig.barsHit) / gig.bars) : 0;
    drawText(ctx, `ON THE BAR ${read}%`, 8, 104, PAPER);
    wrap(this.resultNote, 24).forEach((line, i) => drawText(ctx, line, 8, 116 + i * 10, PAPER));
  }

  private drawCredits(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#100e0c";
    ctx.fillRect(0, 0, GW, GH);
    this.creditLines().forEach((line, i) => {
      const y = this.creditY + i * 12;
      if (y > -10 && y < GH) drawText(ctx, line.slice(0, 26), 8, y, PAPER);
    });
  }

  toastMsg(text: string) {
    this.toast = text;
    this.toastT = 2.4;
  }

  /** QA probe: north-up perspective, left decreases x, right increases x. */
  debugState() {
    return {
      mode: this.mode,
      map: this.save?.map ?? null,
      x: this.save?.x ?? null,
      y: this.save?.y ?? null,
      step: this.save?.step ?? null,
    };
  }
}

export const SCREEN = { w: GW, h: GH };

