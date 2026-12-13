export type TuneStyle = "liquid" | "dancefloor" | "jumpup" | "carnival" | "percussion";

type Kit = {
  kick: string;
  snare: string;
  hat: string;
  bass: string;
  stab: string;
  wave: OscillatorType;
  bassFreq: number;
  hatGain: number;
  stabGain: number;
};

const KITS: Record<TuneStyle, [Kit, Kit]> = {
  liquid: [
    {
      kick: "x.........x.....x.........x.....",
      snare: "....x.......x.......x.......x...",
      hat: "x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.",
      bass: "x.......x.......x.......x.......",
      stab: "........x...............x.......",
      wave: "sawtooth",
      bassFreq: 49,
      hatGain: 0.04,
      stabGain: 0.03,
    },
    {
      kick: "x.........x.....x.........x.....",
      snare: "....x.......x.......x.......x...",
      hat: ".x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x",
      bass: "....x.......x.......x.......x...",
      stab: "................x...............",
      wave: "sawtooth",
      bassFreq: 55,
      hatGain: 0.035,
      stabGain: 0.028,
    },
  ],
  dancefloor: [
    {
      kick: "x..x......x.x...x..x......x..x..",
      snare: "....x.......x.......x.......x...",
      hat: "x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.",
      bass: "x..x..x...x..x..x..x..x...x..x..",
      stab: "x...............x...............",
      wave: "sawtooth",
      bassFreq: 55,
      hatGain: 0.04,
      stabGain: 0.05,
    },
    {
      kick: "x..x..x...x.x...x..x..x...x.x...",
      snare: "....x.......x.......x.......x...",
      hat: "x.xxx.x.x.x.x.x.x.xxx.x.x.x.x.x.",
      bass: ".x..x.x...x..x.x.x..x.x...x..x.x",
      stab: "........x...............x.......",
      wave: "sawtooth",
      bassFreq: 62,
      hatGain: 0.038,
      stabGain: 0.046,
    },
  ],
  jumpup: [
    {
      kick: "x..x......x.x...x..x......x.x...",
      snare: "....x.......x.......x.......x...",
      hat: "x.xxx.x.x.xxx.x.x.xxx.x.x.xxx.x.",
      bass: "x.x.x...x.x.x...x.x.x...x.x.x...",
      stab: "....x.......x.......x.......x...",
      wave: "sawtooth",
      bassFreq: 55,
      hatGain: 0.045,
      stabGain: 0.04,
    },
    {
      kick: "x..x......x.x...x..x......x.x...",
      snare: "....x.......x.......x.......x...",
      hat: "xxx.x.xxx.x.xxx.xxx.x.xxx.x.xxx.",
      bass: ".x.x.x...x.x.x...x.x.x...x.x.x..",
      stab: "........x.......x.......x.......",
      wave: "sawtooth",
      bassFreq: 62,
      hatGain: 0.042,
      stabGain: 0.038,
    },
  ],
  carnival: [
    {
      kick: "x..x......x.x...x..x......x.x...",
      snare: "....x.......x.......x.......x...",
      hat: "x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.",
      bass: "x..x..x.x..x..x.x..x..x.x..x..x.",
      stab: "..x...x...x...x...x...x...x...x.",
      wave: "sawtooth",
      bassFreq: 51,
      hatGain: 0.04,
      stabGain: 0.035,
    },
    {
      kick: "x..x......x.x...x..x......x.x...",
      snare: "....x.......x.......x.......x...",
      hat: ".x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x",
      bass: ".x..x.x...x..x.x.x..x.x...x..x.x",
      stab: "....x...x...x...x...x...x...x...",
      wave: "sawtooth",
      bassFreq: 46,
      hatGain: 0.038,
      stabGain: 0.032,
    },
  ],
  percussion: [
    {
      kick: "x..x......x.x...x..x......x.x...",
      snare: "....x.......x.......x.......x...",
      hat: "x.x.x.xxx.x.x.x.x.x.x.xxx.x.x.x.",
      bass: "x...x..x..x...x.x...x..x..x...x.",
      stab: "..x.....x.....x.....x.....x.....",
      wave: "sawtooth",
      bassFreq: 48,
      hatGain: 0.04,
      stabGain: 0.03,
    },
    {
      kick: "x..x......x.x...x..x......x.x...",
      snare: "....x.......x.......x.......x...",
      hat: "x.xxx.x.x.xxx.x.x.xxx.x.x.xxx.x.",
      bass: "..x...x..x...x...x..x...x..x...x",
      stab: "......x.....x.....x.....x.......",
      wave: "sawtooth",
      bassFreq: 43,
      hatGain: 0.038,
      stabGain: 0.028,
    },
  ],
};

type Deck = {
  low: BiquadFilterNode;
  mid: BiquadFilterNode;
  high: BiquadFilterNode;
  filter: BiquadFilterNode;
  gain: GainNode;
};

function makeDeck(ctx: AudioContext, dest: AudioNode): Deck {
  const low = ctx.createBiquadFilter();
  low.type = "lowshelf";
  low.frequency.value = 120;
  const mid = ctx.createBiquadFilter();
  mid.type = "peaking";
  mid.frequency.value = 800;
  mid.Q.value = 0.7;
  const high = ctx.createBiquadFilter();
  high.type = "highshelf";
  high.frequency.value = 5000;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 14000;
  filter.Q.value = 0.7;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 6;
  comp.ratio.value = 2.4;
  comp.attack.value = 0.004;
  comp.release.value = 0.14;
  const gain = ctx.createGain();
  gain.gain.value = 0.9;
  low.connect(mid);
  mid.connect(high);
  high.connect(filter);
  filter.connect(comp);
  comp.connect(gain);
  gain.connect(dest);
  return { low, mid, high, filter, gain };
}

export class MixerAudio {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  crowd: GainNode | null = null;
  decks: Deck[] = [];
  timer = 0;
  nextStep = 0;
  step = 0;
  playing = false;
  /** True only once the deck audio has actually started. */
  live = false;
  private wantPlay = false;
  bpm = 174;
  styles: [TuneStyle, TuneStyle] = ["liquid", "liquid"];
  muted = false;

  ensure() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const ctx = new AudioContext();
      const master = ctx.createGain();
      master.gain.value = 0.55;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 12;
      comp.ratio.value = 3;
      master.connect(comp);
      comp.connect(ctx.destination);
      const crowd = ctx.createGain();
      crowd.gain.value = 0;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 800;
      bp.Q.value = 0.6;
      const noise = ctx.createBufferSource();
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noise.buffer = buffer;
      noise.loop = true;
      noise.connect(bp);
      bp.connect(crowd);
      crowd.connect(master);
      this.ctx = ctx;
      this.master = master;
      this.crowd = crowd;
      this.noise = noise;
      this.decks = [makeDeck(ctx, master), makeDeck(ctx, master)];
      const bed = ctx.createGain();
      bed.gain.value = 0.16;
      bed.connect(master);
      this.bedGain = bed;
      this.bedDeck = makeDeck(ctx, bed);
    }
    if (this.ctx.state !== "running") void this.ctx.resume().then(() => this.armNoise());
    else this.armNoise();
    this.master!.gain.value = this.muted ? 0 : 0.55;
  }

  private bedGain: GainNode | null = null;
  private bedDeck: Deck | null = null;
  private bedOn = false;
  private bedStep = 0;
  private bedNext = 0;
  private noise: AudioBufferSourceNode | null = null;
  private noiseOn = false;
  private resuming = false;

  private noiseBuf: AudioBuffer | null = null;

  private noiseBuffer(ctx: AudioContext) {
    if (this.noiseBuf && this.noiseBuf.sampleRate === ctx.sampleRate) return this.noiseBuf;
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = buffer;
    return buffer;
  }

  private armNoise() {
    if (this.noiseOn || !this.noise || !this.ctx || this.ctx.state !== "running") return;
    try {
      this.noise.start();
      this.noiseOn = true;
    } catch {
      this.noiseOn = true;
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.55;
    if (this.bedGain) this.bedGain.gain.value = muted ? 0 : 0.16;
  }

  setBed(on: boolean) {
    this.bedOn = on;
    if (!on) return;
    this.ensure();
  }

  tickBed(style: TuneStyle = "liquid") {
    if (!this.bedOn || this.playing || !this.ctx || !this.bedDeck) return;
    if (this.ctx.state !== "running") {
      if (!this.resuming) {
        this.resuming = true;
        void this.ctx.resume().finally(() => {
          this.resuming = false;
        });
      }
      return;
    }
    if (this.bedNext < this.ctx.currentTime - 0.02) this.bedNext = this.ctx.currentTime + 0.05;
    const kit = KITS[style][0];
    const sp = 60 / (style === "jumpup" || style === "dancefloor" ? 174 : 172) / 4;
    const dest = this.bedDeck.low;
    while (this.bedNext < this.ctx.currentTime + 0.18) {
      const step = this.bedStep;
      const time = this.bedNext;
      if (kit.kick[step] === "x") this.kick(this.ctx, dest, time, 0.7);
      if (kit.snare[step] === "x") this.snare(this.ctx, dest, time, 0.65);
      if (kit.hat[step] === "x") this.hat(this.ctx, dest, time, kit.hatGain * 0.55);
      if (kit.bass[step] === "x") this.reese(this.ctx, dest, time, kit.bassFreq, "liquid", 0.42, 0.16);
      this.bedStep = (step + 1) % 32;
      this.bedNext += sp;
    }
  }

  private sources: AudioBufferSourceNode[] = [];
  private fileMode = false;
  private fileToken = 0;
  private buffers = new Map<string, AudioBuffer>();

  start(a: TuneStyle, b: TuneStyle, bpm: number) {
    this.ensure();
    if (!this.ctx) return;
    this.fileToken += 1;
    this.stopSources();
    this.fileMode = false;
    this.live = false;
    this.styles = [a, b];
    this.bpm = bpm;
    this.wantPlay = true;
    this.playing = false;
    this.armPlayback();
  }

  startFiles(urls: [string, string], offsets: [number, number] = [0, 0]) {
    this.ensure();
    if (!this.ctx) return;
    this.fileToken += 1;
    const token = this.fileToken;
    this.stopSources();
    this.fileMode = true;
    this.live = false;
    this.wantPlay = true;
    this.playing = false;
    this.bpm = 174;
    void this.armFiles(urls, offsets, token);
  }

  preload(urls: string[]) {
    this.ensure();
    if (!this.ctx) return;
    for (const url of urls) void this.loadBuffer(url).catch(() => undefined);
  }

  private async armFiles(urls: [string, string], offsets: [number, number], token: number) {
    if (!this.ctx) return;
    if (this.ctx.state !== "running") {
      try {
        await this.ctx.resume();
      } catch {
        return;
      }
    }
    try {
      const buffers = await Promise.all(urls.map((url) => this.loadBuffer(url)));
      if (token !== this.fileToken || !this.fileMode || !this.ctx) return;
      const when = this.ctx.currentTime + 0.08;
      buffers.forEach((buffer, i) => {
        const src = this.ctx!.createBufferSource();
        src.buffer = buffer;
        const trim = this.ctx!.createGain();
        trim.gain.value = 0.42;
        src.connect(trim);
        trim.connect(this.decks[i].low);
        const offset = Math.max(0, Math.min(offsets[i] ?? 0, Math.max(0, buffer.duration - 0.2)));
        src.start(when, offset);
        this.sources.push(src);
      });
      this.playing = true;
      this.live = true;
    } catch {
      if (token !== this.fileToken) return;
      this.fileMode = false;
      this.styles = ["jumpup", "jumpup"];
      this.wantPlay = true;
      this.playing = false;
      this.armPlayback();
    }
  }

  private async loadBuffer(url: string) {
    const cached = this.buffers.get(url);
    if (cached) return cached;
    const res = await fetch(url);
    if (!res.ok) throw new Error(url);
    const audio = await this.ctx!.decodeAudioData(await res.arrayBuffer());
    this.buffers.set(url, audio);
    return audio;
  }

  private stopSources() {
    for (const src of this.sources) {
      try {
        src.stop();
      } catch {
        /* already stopped */
      }
      src.disconnect();
    }
    this.sources = [];
  }

  stop() {
    this.playing = false;
    this.wantPlay = false;
    this.fileMode = false;
    this.live = false;
    this.fileToken += 1;
    this.stopSources();
  }

  private armPlayback() {
    if (!this.wantPlay || !this.ctx) return;
    if (this.ctx.state !== "running") {
      if (!this.resuming) {
        this.resuming = true;
        void this.ctx.resume().finally(() => {
          this.resuming = false;
          this.armPlayback();
        });
      }
      return;
    }
    if (this.playing) return;
    this.step = 0;
    this.nextStep = this.ctx.currentTime + 0.05;
    this.playing = true;
    this.live = true;
  }

  suspend() {
    if (this.ctx && this.ctx.state === "running") void this.ctx.suspend();
  }

  resume() {
    if (this.ctx && this.ctx.state === "suspended") void this.ctx.resume();
  }

  setCrowd(level: number) {
    if (!this.crowd || !this.ctx) return;
    const g = this.muted ? 0 : Math.max(0, Math.min(1, level)) * 0.08;
    this.crowd.gain.setTargetAtTime(g, this.ctx.currentTime, 0.1);
  }

  /** eq bands and filters are 0 cut, 1 unity, 2 boost/open. xf is 0 (A) to 100 (B). */
  setMix(
    xf: number,
    eqA: [number, number, number],
    eqB: [number, number, number],
    filtA: number,
    filtB: number,
  ) {
    if (!this.ctx || this.decks.length < 2) return;
    const x = Math.max(0, Math.min(100, xf)) / 100;
    const now = this.ctx.currentTime;
    this.decks[0].gain.gain.setTargetAtTime(Math.cos(x * Math.PI * 0.5), now, 0.03);
    this.decks[1].gain.gain.setTargetAtTime(Math.sin(x * Math.PI * 0.5), now, 0.03);
    this.applyEq(this.decks[0], eqA, filtA, now);
    this.applyEq(this.decks[1], eqB, filtB, now);
  }

  private applyEq(deck: Deck, eq: [number, number, number], filt: number, now: number) {
    const shelf = (n: number) => (n <= 0 ? -22 : n >= 2 ? 7 : 0);
    deck.low.gain.setTargetAtTime(shelf(eq[0]), now, 0.04);
    deck.mid.gain.setTargetAtTime(shelf(eq[1]), now, 0.04);
    deck.high.gain.setTargetAtTime(shelf(eq[2]), now, 0.04);
    const freq = filt <= 0 ? 520 : filt >= 2 ? 15000 : 2200;
    deck.filter.frequency.setTargetAtTime(freq, now, 0.05);
  }

  tick() {
    if (this.fileMode || !this.wantPlay || !this.ctx) return;
    if (!this.playing || this.ctx.state !== "running") {
      this.armPlayback();
      return;
    }
    const sp = 60 / this.bpm / 4;
    while (this.nextStep < this.ctx.currentTime + 0.18) {
      this.schedule(0, this.step, this.nextStep);
      this.schedule(1, this.step, this.nextStep);
      this.step = (this.step + 1) % 32;
      this.nextStep += sp;
    }
  }

  private schedule(deckIndex: number, step: number, time: number) {
    const ctx = this.ctx;
    const deck = this.decks[deckIndex];
    if (!ctx || !deck) return;
    const kit = KITS[this.styles[deckIndex]][deckIndex];
    const style = this.styles[deckIndex];
    const dest = deck.low;
    const kicked = kit.kick[step] === "x";
    if (kicked) this.kick(ctx, dest, time, 1);
    if (kit.snare[step] === "x") this.snare(ctx, dest, time, 1);
    if (kit.hat[step] === "x") this.hat(ctx, dest, time, kit.hatGain);
    if (kit.bass[step] === "x") {
      const degree = [0, 0, 7, 0, 3, 10, 0, 5][Math.floor(step / 4) % 8];
      const freq = kit.bassFreq * 2 ** (degree / 12);
      const dur = style === "dancefloor" ? 0.34 : style === "liquid" ? 0.46 : 0.2;
      this.reese(ctx, dest, time, freq, style, dur, kicked ? 0.22 : 0.4);
    }
    if (kit.stab[step] === "x") this.stab(ctx, dest, time, kit.bassFreq, style, kit.stabGain);
  }

  private env(ctx: AudioContext, dest: AudioNode, time: number, dur: number, peak: number) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, peak), time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    g.connect(dest);
    return g;
  }

  private kick(ctx: AudioContext, dest: AudioNode, time: number, amt = 1) {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(172, time);
    o.frequency.exponentialRampToValueAtTime(38, time + 0.11);
    const g = this.env(ctx, dest, time, 0.28, 0.9 * amt);
    o.connect(g);
    o.start(time);
    o.stop(time + 0.3);
    const click = ctx.createBufferSource();
    click.buffer = this.noiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800;
    const cg = this.env(ctx, dest, time, 0.02, 0.18 * amt);
    click.connect(hp);
    hp.connect(cg);
    click.start(time);
    click.stop(time + 0.03);
  }

  private snare(ctx: AudioContext, dest: AudioNode, time: number, amt = 1) {
    const body = ctx.createOscillator();
    body.type = "triangle";
    body.frequency.setValueAtTime(196, time);
    body.frequency.exponentialRampToValueAtTime(140, time + 0.08);
    const bg = this.env(ctx, dest, time, 0.1, 0.22 * amt);
    body.connect(bg);
    body.start(time);
    body.stop(time + 0.12);
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1800;
    bp.Q.value = 0.6;
    const ng = this.env(ctx, dest, time, 0.16, 0.42 * amt);
    noise.connect(bp);
    bp.connect(ng);
    noise.start(time);
    noise.stop(time + 0.18);
  }

  private hat(ctx: AudioContext, dest: AudioNode, time: number, peak: number) {
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7000;
    const g = this.env(ctx, dest, time, 0.045, peak);
    noise.connect(hp);
    hp.connect(g);
    noise.start(time);
    noise.stop(time + 0.05);
  }

  private reese(
    ctx: AudioContext,
    dest: AudioNode,
    time: number,
    freq: number,
    style: TuneStyle,
    dur: number,
    peak: number,
  ) {
    const detune = style === "dancefloor" ? 7 : style === "jumpup" ? 9 : 6;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = style === "dancefloor" ? 4 : style === "jumpup" ? 5 : 2.5;
    const open = style === "dancefloor" ? 1400 : style === "jumpup" ? 980 : 640;
    lp.frequency.setValueAtTime(140, time);
    lp.frequency.exponentialRampToValueAtTime(open, time + Math.min(0.12, dur * 0.45));
    lp.frequency.exponentialRampToValueAtTime(style === "liquid" ? 280 : 180, time + dur);
    const g = this.env(ctx, dest, time, dur, peak);
    lp.connect(g);
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(freq, time);
    const sg = this.env(ctx, dest, time, dur, peak * 0.55);
    sub.connect(sg);
    sub.start(time);
    sub.stop(time + dur + 0.02);
    for (const cents of [-detune, detune]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(freq * 2 ** (cents / 1200), time);
      o.connect(lp);
      o.start(time);
      o.stop(time + dur + 0.02);
    }
  }

  private stab(ctx: AudioContext, dest: AudioNode, time: number, root: number, style: TuneStyle, peak: number) {
    const chord = style === "dancefloor" ? [0, 4, 7] : style === "liquid" ? [0, 3, 7] : [0, 7, 12];
    for (const semi of chord) {
      const o = ctx.createOscillator();
      o.type = style === "jumpup" ? "square" : "sawtooth";
      o.frequency.setValueAtTime(root * 4 * 2 ** (semi / 12), time);
      const g = this.env(ctx, dest, time, style === "liquid" ? 0.18 : style === "dancefloor" ? 0.22 : 0.09, peak);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = style === "dancefloor" ? 2200 : 1600;
      bp.Q.value = 2;
      o.connect(bp);
      bp.connect(g);
      o.start(time);
      o.stop(time + 0.2);
    }
  }

  private tone(
    ctx: AudioContext,
    dest: AudioNode,
    time: number,
    freq: number,
    type: OscillatorType,
    dur: number,
    peak: number,
  ) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, time);
    const g = this.env(ctx, dest, time, dur, peak);
    o.connect(g);
    o.start(time);
    o.stop(time + dur + 0.02);
  }

  blip(high = false) {
    try {
      this.ensure();
      if (!this.ctx || !this.master || this.muted || this.ctx.state !== "running") return;
      this.tone(this.ctx, this.master, this.ctx.currentTime, high ? 880 : 440, "square", 0.06, 0.08);
    } catch {
      /* a failed blip must not freeze the menus */
    }
  }

  fanfare(stars: number) {
    this.ensure();
    if (!this.ctx || !this.master || this.muted) return;
    const notes = stars >= 3 ? [523, 659, 784, 1046] : stars === 2 ? [440, 554, 659] : [392, 330];
    notes.forEach((n, i) => this.tone(this.ctx!, this.master!, this.ctx!.currentTime + i * 0.09, n, "square", 0.12, 0.07));
  }
}
