import { useEffect, useRef, useState, type PointerEvent } from "react";
import { JumpGame, type Chrome, type Pad } from "@/game/engine";
import { loadSprites } from "@/game/sprites";

function emptyPad(): Pad {
  return { up: false, down: false, left: false, right: false, a: false, b: false, start: false, nx: 0, ny: 0, xf: null, bands: [] };
}

const EQ = ["CUT", "MID", "HOT"];
const FILT = ["CUT", "HALF", "OPEN"];

type Mix = {
  eq: [[number, number, number], [number, number, number]];
  filt: [number, number];
  xf: number;
};

function freshMix(): Mix {
  return { eq: [[1, 1, 1], [1, 1, 1]], filt: [2, 2], xf: 8 };
}

function Fader({
  label,
  value,
  stops,
  disabled,
  ghost,
  sweep,
  onChange,
  onDrag,
}: {
  label: string;
  value: number;
  stops: string[];
  disabled?: boolean;
  ghost?: number | null;
  sweep?: boolean;
  onChange: (value: number) => void;
  onDrag: (down: boolean) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const max = stops.length - 1;
  function fromPoint(clientX: number, clientY: number) {
    const el = ref.current;
    if (!el || disabled) return;
    const rect = el.getBoundingClientRect();
    const horizontal = rect.width > rect.height;
    const t = horizontal
      ? (clientX - rect.left) / Math.max(1, rect.width)
      : 1 - (clientY - rect.top) / Math.max(1, rect.height);
    onChange(Math.max(0, Math.min(max, Math.round(t * max))));
  }
  const showing = ghost != null && !disabled;
  return (
    <div className={disabled ? "fader is-locked" : showing ? "fader is-hint" : "fader"}>
      <span className="fader-name">{label}</span>
      <div
        ref={ref}
        className="fader-track"
        role="slider"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={disabled ? 0 : value}
        aria-valuetext={disabled ? "Locked" : stops[value]}
        aria-label={label}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        onPointerDown={(e) => {
          if (disabled) return;
          onDrag(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPoint(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (disabled || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          fromPoint(e.clientX, e.clientY);
        }}
        onPointerUp={() => onDrag(false)}
        onPointerCancel={() => onDrag(false)}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === "ArrowUp") onChange(Math.min(max, value + 1));
          if (e.key === "ArrowDown") onChange(Math.max(0, value - 1));
        }}
      >
        <i style={{ ["--lvl" as string]: `${((disabled ? 0 : value) / max) * 100}%` }} />
        {showing ? (
          <b className={sweep ? "fader-ghost is-sweep" : "fader-ghost"} style={{ ["--lvl" as string]: `${((ghost ?? 0) / max) * 100}%` }} />
        ) : null}
      </div>
      <span className="fader-val">{disabled ? "LOCK" : stops[value]}</span>
    </div>
  );
}

export function GameShell() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const padRef = useRef<Pad>(emptyPad());
  const gameRef = useRef<JumpGame | null>(null);
  const dragRef = useRef(false);
  const mixSig = useRef("");
  const mixerRef = useRef<HTMLDivElement>(null);
  const hudSig = useRef("");
  const [chrome, setChrome] = useState<Chrome>("pad");
  const [muted, setMuted] = useState(false);
  const [mix, setMix] = useState<Mix>(freshMix);
  const [hud, setHud] = useState<ReturnType<JumpGame["hud"]> | null>(null);
  const [intro, setIntro] = useState<"play" | "out" | "done">("play");
  const [devOpen, setDevOpen] = useState(false);

  useEffect(() => {
    if (intro !== "play") return;
    const id = window.setTimeout(() => setIntro("out"), 4200);
    return () => window.clearTimeout(id);
  }, [intro]);

  useEffect(() => {
    if (intro !== "out") return;
    const id = window.setTimeout(() => setIntro("done"), 700);
    return () => window.clearTimeout(id);
  }, [intro]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    loadSprites();
    const game = new JumpGame(padRef.current, (next) => {
      setChrome(next);
      if (next === "mixer") setMix(freshMix());
    });
    gameRef.current = game;
    setMuted(game.audio.muted);
    const probe = {
      setHeld(next: Partial<Pad>) {
        Object.assign(padRef.current, next);
      },
      state: () => game.debugState(),
      debugWin: () => {
        if (game.gig) game.gig.score = 9999;
      },
      debugGig: () => {
        const live = game as unknown as {
          save: { skills: string[] } | null;
          pendingGig: string;
          beginGig: () => void;
          begin: (hero: "aj", pronouns: "they") => void;
        };
        if (!live.save) live.begin("aj", "they");
        if (!live.save) return;
        live.save.skills = ["crossfade", "eq", "filter", "bassswap"];
        live.pendingGig = "practice-xf";
        live.beginGig();
      },
    };
    (window as unknown as { __jumpUp?: typeof probe }).__jumpUp = probe;

    const fit = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width > 900 ? 320 : 240;
      const height = Math.max(160, Math.round(width * (rect.height / Math.max(1, rect.width))));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };
    fit();
    window.addEventListener("resize", fit);

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      try {
        fit();
        game.update(dt);
        game.draw(ctx);
      } catch (err) {
        const message = err instanceof Error ? err.message : "The scene failed to draw.";
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = "#100e0c";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#efe8dc";
        ctx.font = "14px sans-serif";
        ctx.fillText("JUMP UP", 16, 28);
        ctx.fillText(message.slice(0, 80), 16, 52);
        console.error(err);
      }
      const nextHud = game.hud();
      const run = game.gig;
      const mixBit = run ? `${run.eq[0].join("")}${run.eq[1].join("")}${run.filt.join("")}${Math.round(run.xf)}` : "";
      const hudBit = [
        nextHud.mode,
        nextHud.map,
        nextHud.objective,
        nextHud.toast,
        nextHud.talk?.who ?? "",
        nextHud.talk?.text ?? "",
        nextHud.talk?.face ?? "",
        nextHud.talk?.choices.join("|") ?? "",
        nextHud.talk?.choice ?? "",
        nextHud.gig?.cue ?? "",
        nextHud.gig?.hint ?? "",
        nextHud.gig?.popup ?? "",
        nextHud.gig?.score ?? "",
        nextHud.gig?.combo ?? "",
        nextHud.gig ? Math.round(nextHud.gig.meter * 40) : "",
        nextHud.gig ? Math.round(nextHud.gig.crowd) : "",
        nextHud.practice.map((item) => item.id).join(","),
      ].join("~");
      if (hudBit !== hudSig.current) {
        hudSig.current = hudBit;
        setHud(nextHud);
      }
      if (run && !dragRef.current && mixBit !== mixSig.current) {
        mixSig.current = mixBit;
        setMix({
          eq: [
            [run.eq[0][0], run.eq[0][1], run.eq[0][2]],
            [run.eq[1][0], run.eq[1][1], run.eq[1][2]],
          ],
          filt: [run.filt[0], run.filt[1]],
          xf: run.xf,
        });
      }
    };
    raf = requestAnimationFrame(loop);

    const mapKey = (code: string): keyof Pad | null => {
      if (code === "ArrowUp" || code === "KeyW") return "up";
      if (code === "ArrowDown" || code === "KeyS") return "down";
      if (code === "ArrowLeft" || code === "KeyA") return "left";
      if (code === "ArrowRight" || code === "KeyD") return "right";
      if (code === "KeyZ" || code === "Space") return "a";
      if (code === "KeyX" || code === "Backspace") return "b";
      if (code === "Enter") return "start";
      return null;
    };
    const down = (e: KeyboardEvent) => {
      const key = mapKey(e.code);
      if (key) {
        e.preventDefault();
        (padRef.current[key] as boolean) = true;
      }
      if (e.repeat) return;
      const bandKey: Record<string, { deck: 0 | 1; index: number }> = {
        Digit1: { deck: 0, index: 0 },
        Digit2: { deck: 0, index: 1 },
        Digit3: { deck: 0, index: 2 },
        Digit4: { deck: 0, index: 3 },
        Digit7: { deck: 1, index: 0 },
        Digit8: { deck: 1, index: 1 },
        Digit9: { deck: 1, index: 2 },
        Digit0: { deck: 1, index: 3 },
      };
      if (bandKey[e.code]) padRef.current.bands.push(bandKey[e.code]);
    };
    const up = (e: KeyboardEvent) => {
      const key = mapKey(e.code);
      if (!key) return;
      (padRef.current[key] as boolean) = false;
    };
    const blur = () => {
      const pad = padRef.current;
      pad.up = pad.down = pad.left = pad.right = pad.a = pad.b = pad.start = false;
      pad.nx = 0;
      pad.ny = 0;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      cancelAnimationFrame(raf);
      game.audio.stop();
      window.removeEventListener("resize", fit);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, []);

  function bind(flag: "up" | "down" | "left" | "right" | "a" | "b" | "start") {
    return {
      onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
        e.preventDefault();
        padRef.current[flag] = true;
        if (flag === "a") gameRef.current?.tapA();
        if (flag === "b") gameRef.current?.tapB();
        if (flag === "start") gameRef.current?.tapStart();
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* synthetic test events have no pointer */
        }
      },
      onPointerUp: () => {
        padRef.current[flag] = false;
      },
      onPointerCancel: () => {
        padRef.current[flag] = false;
      },
    };
  }

  function locked(deck: 0 | 1, index: number) {
    const live = gameRef.current;
    const current = live?.gig;
    const save = live?.save;
    if (!current || !save) return true;
    if (index < 3) return !save.skills.includes("eq") && current.id !== "practice-eq" && current.id !== "jam-eq";
    return !save.skills.includes("filter") && current.id !== "practice-filter" && current.id !== "jam-filter";
  }

  function writeBand(deck: 0 | 1, index: number, value: number) {
    const gig = gameRef.current?.gig;
    if (!gig || locked(deck, index)) return;
    if (index < 3) gig.eq[deck][index] = value;
    else gig.filt[deck] = value;
    setMix((prev) => {
      const eq: Mix["eq"] = [
        [prev.eq[0][0], prev.eq[0][1], prev.eq[0][2]],
        [prev.eq[1][0], prev.eq[1][1], prev.eq[1][2]],
      ];
      const filt: Mix["filt"] = [prev.filt[0], prev.filt[1]];
      if (index < 3) eq[deck][index] = value;
      else filt[deck] = value;
      mixSig.current = `${eq[0].join("")}${eq[1].join("")}${filt.join("")}${Math.round(prev.xf)}`;
      return { eq, filt, xf: prev.xf };
    });
  }

  function writeXf(value: number) {
    const gig = gameRef.current?.gig;
    if (gig) gig.xf = value;
    padRef.current.xf = value;
    setMix((prev) => {
      mixSig.current = `${prev.eq[0].join("")}${prev.eq[1].join("")}${prev.filt.join("")}${Math.round(value)}`;
      return { ...prev, xf: value };
    });
  }

  const onTitle = hud?.mode === "title";

  return (
    <div className={onTitle ? "stage is-title" : "stage"}>
      <canvas
        ref={canvasRef}
        onPointerDown={() => {
          const mode = gameRef.current?.mode;
          if (mode === "title" || mode === "file" || mode === "hero" || mode === "voice" || mode === "confirm") {
            gameRef.current?.confirmMenu();
          }
        }}
      />
      <header className="topbar">
        <div>
          <p className="logo">JUMP UP</p>
          <p className="objective">{hud?.objective}</p>
          {hud?.play ? (
            <button type="button" className="play-gig" onClick={() => gameRef.current?.playGig()}>
              {hud.play}
            </button>
          ) : null}
        </div>
        <div className="top-actions">
          {chrome !== "mixer" && hud && !["title", "file", "hero", "voice", "confirm"].includes(hud.mode) ? (
            <button type="button" className="ghost" aria-label="Start" onClick={() => gameRef.current?.confirmMenu()}>
              START
            </button>
          ) : null}
          <button
            type="button"
            className="ghost"
            aria-label={muted ? "Unmute" : "Mute"}
            onClick={() => {
              gameRef.current?.toggleMute();
              setMuted(gameRef.current?.audio.muted ?? false);
            }}
          >
            {muted ? "MUTED" : "SOUND"}
          </button>
        </div>
      </header>
      {hud && (hud.mode === "title" || hud.mode === "file" || hud.mode === "hero" || hud.mode === "voice" || hud.mode === "confirm") ? (
        <button type="button" className="start" onClick={() => gameRef.current?.confirmMenu()}>
          {hud.mode === "title" ? "START" : hud.mode === "file" ? "CONTINUE" : "CONFIRM"}
        </button>
      ) : null}
      {hud?.gig && hud.mode !== "pause" ? (
        <section className="gig-read">
          <div className="gig-line">
            <p>{hud.gig.want ? `${hud.gig.cue} · ${hud.gig.want}` : hud.gig.cue}</p>
            <p>
              {hud.gig.score} ×{hud.gig.combo}
            </p>
          </div>
          <div className="meter" aria-hidden="true">
            <i style={{ width: `${Math.round(hud.gig.meter * 100)}%` }} />
            <b />
          </div>
          <p className="hint">{hud.gig.hint}</p>
          <div className="crowd" aria-label="Crowd">
            <i style={{ width: `${Math.max(0, Math.min(100, hud.gig.crowd))}%` }} />
          </div>
          {hud.gig.popup ? <p className="popup">{hud.gig.popup}</p> : null}
        </section>
      ) : null}
      {chrome === "mixer" ? (
        <div className={hud?.mode === "pause" ? "mixer-overlay is-hidden" : "mixer-overlay"} ref={mixerRef}>
          <div className="deck deck-a">
            <p className="deck-name">A</p>
            <div className="faders">
              {EQ.map((name, index) => {
                const mark = hud?.gig?.demo?.marks.find((m) => m.deck === 0 && m.band === index);
                return (
                  <Fader
                    key={`a${name}`}
                    label={name === "CUT" ? "LOW" : name === "MID" ? "MID" : "HIGH"}
                    value={mix.eq[0][index]}
                    stops={EQ}
                    disabled={locked(0, index)}
                    ghost={mark?.stop}
                    onDrag={(down) => {
                      dragRef.current = down;
                    }}
                    onChange={(value) => writeBand(0, index, value)}
                  />
                );
              })}
              <Fader
                label="FILT"
                value={mix.filt[0]}
                stops={FILT}
                disabled={locked(0, 3)}
                ghost={hud?.gig?.demo?.marks.find((m) => m.deck === 0 && m.band === 3)?.stop}
                sweep={hud?.gig?.demo?.marks.some((m) => m.deck === 0 && m.band === 3 && m.sweep)}
                onDrag={(down) => {
                  dragRef.current = down;
                }}
                onChange={(value) => writeBand(0, 3, value)}
              />
            </div>
          </div>
          <div className="deck deck-b">
            <p className="deck-name">B</p>
            <div className="faders">
              {(["LOW", "MID", "HIGH"] as const).map((name, index) => {
                const mark = hud?.gig?.demo?.marks.find((m) => m.deck === 1 && m.band === index);
                return (
                  <Fader
                    key={`b${name}`}
                    label={name}
                    value={mix.eq[1][index]}
                    stops={EQ}
                    disabled={locked(1, index)}
                    ghost={mark?.stop}
                    onDrag={(down) => {
                      dragRef.current = down;
                    }}
                    onChange={(value) => writeBand(1, index, value)}
                  />
                );
              })}
              <Fader
                label="FILT"
                value={mix.filt[1]}
                stops={FILT}
                disabled={locked(1, 3)}
                ghost={hud?.gig?.demo?.marks.find((m) => m.deck === 1 && m.band === 3)?.stop}
                sweep={hud?.gig?.demo?.marks.some((m) => m.deck === 1 && m.band === 3 && m.sweep)}
                onDrag={(down) => {
                  dragRef.current = down;
                }}
                onChange={(value) => writeBand(1, 3, value)}
              />
            </div>
          </div>
          <div
            className="xfader"
            onPointerDown={(e) => {
              dragRef.current = true;
              (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
              const rect = e.currentTarget.getBoundingClientRect();
              writeXf(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)));
            }}
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const rect = e.currentTarget.getBoundingClientRect();
              writeXf(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)));
            }}
            onPointerUp={() => {
              dragRef.current = false;
              padRef.current.xf = null;
            }}
            onPointerCancel={() => {
              dragRef.current = false;
              padRef.current.xf = null;
            }}
          >
            <span>A</span>
            <div className={hud?.gig?.demo?.xf ? `xf-track is-${hud.gig.demo.xf}` : "xf-track"} role="slider" aria-label="Crossfader" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(mix.xf)}>
              <i style={{ left: `calc(${mix.xf}% - 14px)` }} />
              {hud?.gig?.demo?.xf ? <b className="xf-ghost" /> : null}
            </div>
            <span>B</span>
          </div>
          <button type="button" className="ghost pause" aria-label="Pause" {...bind("start")}>
            PAUSE
          </button>
        </div>
      ) : hud && ["title", "file", "hero", "voice", "confirm"].includes(hud.mode) ? null : (
        <div className="pad">
          <div className="dpad">
            <button type="button" className="key up" aria-label="Up" {...bind("up")}>
              ↑
            </button>
            <button type="button" className="key left" aria-label="Left" {...bind("left")}>
              ←
            </button>
            <button type="button" className="key right" aria-label="Right" {...bind("right")}>
              →
            </button>
            <button type="button" className="key down" aria-label="Down" {...bind("down")}>
              ↓
            </button>
          </div>
          <div className="face">
            <button type="button" className="key round" aria-label="B" {...bind("b")}>
              B
            </button>
            <button type="button" className="key round" aria-label="A" {...bind("a")}>
              A
            </button>
          </div>
        </div>
      )}
      {hud?.talk ? (
        <section className="talk">
          {hud.talk.face ? <img src={`/sprites/face/${hud.talk.face}.png`} alt="" /> : null}
          <div>
            <p>{hud.talk.who}</p>
            <p>{hud.talk.text}</p>
            {hud.talk.choices.length > 0 ? (
              <div className="choices">
                {hud.talk.choices.map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    className={i === hud.talk?.choice ? "key on" : "key"}
                    onClick={() => gameRef.current?.choose(i)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : (
              <button type="button" className="key" onClick={() => gameRef.current?.tapA()}>
                NEXT
              </button>
            )}
          </div>
        </section>
      ) : null}
      {intro === "done" && hud?.mode !== "talk" && hud?.mode !== "credits" ? (
        <div className="dev">
          <button type="button" className="ghost dev-toggle" onClick={() => setDevOpen((open) => !open)}>
            SKIP
          </button>
          {devOpen ? (
            <div className="dev-panel">
              {(gameRef.current?.devBeats() ?? []).map((beat) => (
                <button
                  key={beat.id}
                  type="button"
                  onClick={() => {
                    gameRef.current?.devJump(beat.id);
                    setDevOpen(false);
                  }}
                >
                  {beat.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      {onTitle ? (
        <div className="title-hero">
          <div className="veil" />
          <div className="title-copy">
            <p>DRUM AND BASS</p>
            <h1>JUMP UP</h1>
          </div>
        </div>
      ) : null}
      {intro !== "done" ? (
        <button
          type="button"
          className={intro === "out" ? "intro is-out" : "intro"}
          onClick={() => {
            gameRef.current?.audio.ensure();
            setIntro("out");
          }}
        >
          <span className="intro-inner">
            <span className="spin-ring" />
            <img src="/sprites/walk/aj-2.png" alt="" />
            <p className="labs">AJ LABS</p>
            <p className="presents">PRESENTS</p>
          </span>
        </button>
      ) : null}
    </div>
  );
}
