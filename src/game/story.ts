import {
  ARENAS,
  GIGS,
  HEROES,
  heroGift,
  otherHeroes,
  powerOf,
  needPower,
  poss,
  subj,
  verbIs,
  type HeroId,
  type Save,
  type SkillId,
} from "@/game/content";

// Plot, backstories, and rival scenes stay inside drum and bass.
// The tour is the same whoever you play. The two you don't pick are rival DJs.

export type Effect =
  | { op: "step"; to: number }
  | { op: "flag"; key: string }
  | { op: "skill"; id: SkillId }
  | { op: "song"; id: string }
  | { op: "gig"; id: string }
  | { op: "shop" }
  | { op: "travel" }
  | { op: "arenas" }
  | { op: "busk" }
  | { op: "warp"; map: string; x: number; y: number }
  | { op: "credits" }
  | { op: "noop" }
  | { op: "and"; list: Effect[] };

export type Line = { who: string; text: string; face?: string };
export type Choice = { label: string; next?: Dialog; effect?: Effect };
export type Dialog = { lines: Line[]; choices?: Choice[]; effect?: Effect };

const you = (save: Save) => HEROES[save.hero].name;

function faceFor(save: Save, who: string): string | undefined {
  if (who === "YOU") return save.hero;
  if (who === "RIVAL") return otherHeroes(save.hero)[0];
  const known = ["nia", "kes", "sable", "mara", "hex", "riot", "aj", "ortizem", "voltrix"];
  const id = who.toLowerCase();
  if (known.includes(id)) return id;
  if (id === "pera" || id === "sol" || id === "elder" || id === "tech" || id === "rook" || id === "coach") return undefined;
  return undefined;
}

export function withFaces(save: Save, lines: Line[]): Line[] {
  return lines.map((line) => ({ ...line, face: line.face ?? faceFor(save, line.who) }));
}

function rivalLine(save: Save, stars: number): Line {
  const [a, b] = otherHeroes(save.hero);
  const name = HEROES[a].name;
  const nice = stars >= 2;
  const table: Record<HeroId, [string, string]> = {
    aj: [
      "The rewind was late. Jump-up does not wait.",
      "They jumped. I'll give you the barrier.",
    ],
    ortizem: [
      "You rushed the roller. Liquid needs the whole phrase.",
      "The vocal sat. Don't slam the next one.",
    ],
    voltrix: [
      "You buried the hook. Dancefloor needs the drop on the one.",
      "The room went up. Don't rush the next build.",
    ],
  };
  const pair = table[a];
  return { who: name, text: nice ? pair[1] : pair[0], face: a };
}

function secondRival(save: Save, stars: number): Line {
  const b = otherHeroes(save.hero)[1];
  const nice = stars >= 2;
  return {
    who: HEROES[b].name,
    face: b,
    text: nice ? "Next city. Same story. Meaner drums." : "The scene will eat a messy low end. Learn the blend.",
  };
}

export function cellarBrief(): Dialog {
  return {
    lines: [
      { who: "NIA", face: "nia", text: "A is playing. B is already building, quiet." },
      { who: "NIA", face: "nia", text: "Stay on A." },
      { who: "NIA", face: "nia", text: "On the drop, take it to B." },
    ],
    effect: { op: "gig", id: "cellar" },
  };
}

export function attention(who: string, save: Save) {
  const skills = save.skills ?? [];
  const cleared = save.cleared ?? [];
  if (who === "nia" && (save.step === 2 || save.step === 6 || save.step === 10)) return true;
  if (who === "kes" && save.step >= 4 && !skills.includes("eq")) return true;
  if (who === "mara" && save.step >= 7 && !skills.includes("filter")) return true;
  if (who === "coach" && save.step >= 10 && !cleared.includes("nowland")) return true;
  if (who === "station" && save.step >= 12) return true;
  if (who === "hex" && !skills.includes("bassswap") && save.step >= 12) return true;
  if (who === "riot" && !skills.includes("quickcut") && save.step >= 13) return true;
  if (who === "pera" && !skills.includes("phrase") && save.step >= 14) return true;
  if (who === "tech" && !skills.includes("filterbuild") && save.step >= 15) return true;
  if (who === "sol" && !skills.includes("longblend") && save.step >= 16) return true;
  if (who === "elder" && !skills.includes("crowdread") && save.step >= 17) return true;
  if (who === "sable" && save.step === 19) return true;
  if (who === "booker" && !!save.flags?.wave) return true;
  if (who === "rook" && !!save.flags?.wave && ARENAS.every((id) => cleared.includes(id))) return true;
  return false;
}

export function talkTo(who: string, save: Save): Dialog | null {
  const lines = (ls: Line[], extra?: Partial<Dialog>): Dialog => ({
    lines: withFaces(save, ls),
    ...extra,
  });

  if (who === "decks") {
    if (!save.skills.includes("crossfade")) {
      return lines(
        [
          { who: "YOU", text: "Laptop's cracked. The decks still hum." },
          { who: "YOU", text: "Crossfader only. Hold the middle when the bracket lands." },
        ],
        { effect: { op: "gig", id: "practice-xf" } },
      );
    }
    return lines([{ who: "YOU", text: "The bedroom can wait. The city doesn't." }]);
  }

  if (who === "nia") {
    if (save.step < 2) return lines([{ who: "NIA", text: "Practice first. I don't book a maybe." }]);
    if (save.step === 2) {
      return lines(
        [
          { who: "NIA", text: "You the bedroom DJ? Cellar. Tonight." },
          { who: "NIA", text: "Don't blow my PA. Blend like you mean it." },
        ],
        { effect: { op: "step", to: 3 } },
      );
    }
    if (save.step === 3) return lines([{ who: "NIA", text: "Southwest door. The Cellar. Go." }]);
    if (save.step === 4) return lines([{ who: "NIA", text: "Kes is on the center path. Learn the lows before Lock-In." }]);
    if (save.step === 6) return lines([{ who: "NIA", text: "Lock-In is the east door, middle row. They locked it for a reason." }]);
    if (save.step === 7) return lines([{ who: "NIA", text: "Mara's in the shop, southeast. Then Dalston will have you." }]);
    if (save.step === 9) return lines([{ who: "NIA", text: "Dalston Basement. South-west door. Make the drop obvious." }]);
    if (save.step === 10) return lines([{ who: "NIA", text: "Coach on the south path. Nowland. Don't embarrass us in a field." }]);
    if (save.step >= 12) {
      return lines([
        { who: "NIA", text: "World's texting. Station's the one by the coach." },
        { who: "NIA", text: "Come back when the rooms get mean. I'll still be here." },
      ]);
    }
    return lines([{ who: "NIA", text: "I'm working. So are you." }]);
  }

  if (who === "kes") {
    if (!save.skills.includes("eq") && save.step >= 4) {
      return lines(
        [
          { who: "KES", text: "Hear mud? That's both lows up. The kick has no home." },
          { who: "KES", text: "Cut the one leaving. Boost the one arriving. Three bands. Low, mid, high." },
          { who: "KES", text: "Drill's in my ears. Do it until you hate being sloppy." },
        ],
        { effect: { op: "and", list: [{ op: "skill", id: "eq" }, { op: "gig", id: "practice-eq" }] } },
      );
    }
    if (!save.skills.includes("eq")) return lines([{ who: "KES", text: "Finish a real room first. Then I'll show you the lows." }]);
    return lines([{ who: "KES", text: "Lows are a promise. Don't make it twice." }]);
  }

  if (who === "mara") {
    if (!save.skills.includes("filter") && save.step >= 7) {
      return lines(
        [
          { who: "MARA", text: "Filter is a curtain. Close it and the tune becomes a rumor." },
          { who: "MARA", text: "Open it on the drop. Hats come back like a light." },
        ],
        { effect: { op: "and", list: [{ op: "skill", id: "filter" }, { op: "gig", id: "practice-filter" }] } },
      );
    }
    return {
      lines: withFaces(save, [
        { who: "MARA", text: "Shop's open. Points for tunes. No paywall, no timer. Just the work." },
      ]),
      choices: [
        { label: "SHOP", effect: { op: "shop" } },
        { label: "LATER" },
      ],
    };
  }

  if (who === "coach") {
    if (save.step >= 10 && !save.cleared.includes("nowland")) {
      return lines(
        [
          { who: "COACH", text: "Kent. Field. Big rig. You on the list?" },
          { who: "YOU", text: "Apparently." },
        ],
        { effect: { op: "warp", map: "nowland", x: 8, y: 8 } },
      );
    }
    if (save.cleared.includes("nowland")) return lines([{ who: "COACH", text: "Nowland's done. Station sends you further." }]);
    return lines([{ who: "COACH", text: "No list, no seat. Play the basements." }]);
  }

  if (who === "station") {
    if (save.step >= 12 || save.step >= 22) {
      return lines([{ who: "STATION", text: "Where to. They already printed your name wrong." }], {
        effect: { op: "travel" },
      });
    }
    return lines([{ who: "STATION", text: "Overseas desk is dark. Earn the field first." }]);
  }

  if (who === "hex") {
    if (!save.skills.includes("bassswap")) {
      return lines(
        [
          { who: "HEX", text: "Bass swap. Cut the outgoing low before the fader arrives." },
          { who: "HEX", text: "Boost the new low under the old melody. Then blend. No two subs." },
        ],
        { effect: { op: "skill", id: "bassswap" } },
      );
    }
    return lines([{ who: "HEX", text: "If I hear two subs I leave. Berlin agrees." }]);
  }

  if (who === "riot") {
    if (!save.skills.includes("quickcut")) {
      return lines(
        [
          { who: "RIOT", text: "Quick cut. Slam the fader end to end on the snare." },
          { who: "RIOT", text: "Late is a mistake. On the hit it's a shout. Do it once, not all night." },
        ],
        { effect: { op: "skill", id: "quickcut" } },
      );
    }
    return lines([{ who: "RIOT", text: "If they're not yelling, cut harder or go home." }]);
  }

  if (who === "pera") {
    if (!save.skills.includes("phrase")) {
      return lines(
        [
          { who: "PERA", text: "Tunes breathe in sixteens. The bracket is the inhale." },
          { who: "PERA", text: "Wait for it. Phrase ear. Your snares will stop arguing." },
        ],
        { effect: { op: "skill", id: "phrase" } },
      );
    }
    return lines([{ who: "PERA", text: "The street already knows the downbeat. Catch up." }]);
  }

  if (who === "tech") {
    if (!save.skills.includes("filterbuild")) {
      return lines(
        [
          { who: "TECH", text: "Don't open the filter like a door. Build it." },
          { who: "TECH", text: "Closed, then half, then open as the bracket lands. A ramp." },
        ],
        { effect: { op: "skill", id: "filterbuild" } },
      );
    }
    return lines([{ who: "TECH", text: "Silence in this room means they are listening. Don't waste it." }]);
  }

  if (who === "sol") {
    if (!save.skills.includes("longblend")) {
      return lines(
        [
          { who: "SOL", text: "Long blend. Leave the fader in the middle for a whole phrase." },
          { who: "SOL", text: "Let them share the air. Then choose. Liquid lives there." },
        ],
        { effect: { op: "skill", id: "longblend" } },
      );
    }
    return lines([{ who: "SOL", text: "Sunrise is a privilege. Don't talk over it." }]);
  }

  if (who === "elder") {
    if (!save.skills.includes("crowdread")) {
      return lines(
        [
          { who: "ELDER", text: "The room asks. BASS, SPACE, or ENERGY." },
          { who: "ELDER", text: "Read it before you touch the fader. That's the skill." },
        ],
        { effect: { op: "skill", id: "crowdread" } },
      );
    }
    return lines([{ who: "ELDER", text: "Drums were here before the bass was a product." }]);
  }

  if (who === "sable") {
    if (save.step === 19 || (save.map === "miami" && save.cleared.includes("riptide") && !save.flags.signed && !save.flags.wave)) {
      return choiceDialog(save);
    }
    if (save.flags.signed) {
      return lines([{ who: "SABLE", text: "You signed. The poster is already our color. Smile like you chose it." }]);
    }
    if (!save.flags.metSable && save.cleared.includes("nowland")) {
      return lines(
        [
          { who: "SABLE", text: "Meridian House. We buy rooms like this field." },
          { who: "SABLE", text: "Enjoy the dirt. We'll talk when the rooms are bigger." },
        ],
        { effect: { op: "flag", key: "metSable" } },
      );
    }
    return lines([{ who: "SABLE", text: "Keep playing. We're patient. That's the frightening part." }]);
  }

  if (who === "rival-a" || who === "rival-b") {
    const idx = who === "rival-a" ? 0 : 1;
    const id = otherHeroes(save.hero)[idx];
    const name = HEROES[id].name;
    const beat = !!save.flags[`beat-${save.map}`];
    const sound = HEROES[id].style === "jumpup" ? "jump-up" : HEROES[id].style === "liquid" ? "liquid" : "dancefloor";
    if (!save.skills.includes("crossfade")) {
      return lines([{ who: name, face: id, text: "Learn the fader in your room. Then come find me." }]);
    }
    if (beat) {
      return lines([
        { who: name, face: id, text: HEROES[id].past },
        { who: name, face: id, text: "You took this corner. I'll be in the next city with a harder " + sound + " set." },
      ]);
    }
    return lines(
      [
        { who: name, face: id, text: HEROES[id].past },
        {
          who: name,
          face: id,
          text:
            idx === 0
              ? `I didn't get the bedroom. I got the street. This corner stays ${sound} until you play it cleaner.`
              : `Same tour as you. Different drums. I play ${sound}. The street is louder than your laptop.`,
        },
        { who: name, face: id, text: "No battle. A set. Two tunes, one crossfader. Beat a clean pass and the reps stick." },
      ],
      {
        choices: [
          { label: "PLAY", effect: { op: "gig", id: "rival" } },
          { label: "NOT NOW" },
        ],
      },
    );
  }

  if (who.startsWith("local:")) {
    const n = Number(who.split(":")[2] ?? "0");
    const name = LOCAL_NAMES[n % LOCAL_NAMES.length];
    const tip = LOCAL_TIPS[n % LOCAL_TIPS.length];
    return lines([
      { who: name, text: tip },
      { who: name, text: roamHint(save) },
    ]);
  }

  if (who === "rook") {
    if (save.flags.wave && ARENAS.every((id) => save.cleared.includes(id))) {
      return lines(
        [
          { who: "ROOK", text: "Four arenas. They asked you. That's the flip." },
          { who: "ROOK", text: "Sign the next kid before a tower does. That's the whole label." },
        ],
        { effect: { op: "credits" } },
      );
    }
    return lines([
      { who: "ROOK", text: "I'm the first name on your list. Don't make me a product." },
      { who: "YOU", text: "Then we book rooms that still smell like cables." },
    ]);
  }

  if (who === "booker") {
    if (!save.flags.wave) return lines([{ who: "BOOKER", text: "This loft isn't yours." }]);
    return lines([{ who: "BOOKER", text: "Promoters are queueing. Pick a room." }], { effect: { op: "arenas" } });
  }

  return null;
}

const LOCAL_NAMES = ["DENZ", "KAI", "RIN", "MO", "SASHA", "JUNE", "LEX", "OMAR", "NICO", "BEX", "IVO", "HANA", "CRUZ", "NOEL", "AMI"];

const LOCAL_TIPS = [
  "Crossfader is a walk, not a jump. If you can hear both kicks shouting, you are not in the middle, you are in the mess.",
  "Park on one tune. Only travel the middle when the phrases agree. Then get off it.",
  "Count eight. The bracket is the one. Blending on the five makes the snares argue.",
  "Incoming low goes hot. The tune that is leaving gets its low cut. Two subs is mud.",
  "Filter closed is a rumor. Open it on the drop so the hats come back like a light.",
  "A quick cut is one shout. Do it on the snare. Doing it every bar is panic.",
  "Long blend means you trust the middle for a whole phrase. Ride the mids so the voices don't pile up.",
  "Bass swap before the fader arrives. New low under the old melody, then you finish the blend.",
  "If the room wants space, pick one tune and let it speak. Energy is a cut or a filter, not more volume.",
  "Double drop once. Both filters open, fader near center, then commit. Twice in a row is noise.",
  "Match the room. A roller crowd wants the long blend. A dancefloor room wants the drop.",
  "Reps are the level-up. Booked gigs pay the story. Corners pay the skill.",
  "Watch the bar, not your feet. The cue is the downbeat, and the hold is the skill.",
  "Hats are the high band. If the drop feels dull, the filter is still shut.",
  "Leave a little early rather than a lot late. The phrase will not wait for you.",
];

function roamHint(save: Save) {
  const reps = powerOf(save);
  if (save.step < 2) return "Laptop first. The city does not book a maybe.";
  if (!save.skills.includes("crossfade")) return "Bedroom fader. Then the street will talk to you.";
  if (save.step < 4) return "Nia works the high street. Cellar door is the south-west building. Speakers on the path are for busking.";
  if (reps < needPower("lockin")) return `Lock-In wants ${needPower("lockin")} reps. You have ${reps}. Busk a corner.`;
  if (save.step < 7) return "Kes is on the center path. Learn the lows, then the east door opens.";
  if (reps < needPower("dalston")) return `Dalston wants ${needPower("dalston")} reps. Street sets count. You have ${reps}.`;
  if (save.step < 12) return "Coach and the station are south. Meaner cities want more reps than one basement can give.";
  const next = ["bunker", "hangar", "selva", "circuit", "driftwood", "baobab", "riptide"].find((id) => !save.cleared.includes(id));
  if (next) return `${GIGS[next].name} wants ${needPower(next)} reps. You have ${reps}. Keep busking.`;
  return "You can play anywhere with a speaker now. The crate grows every new booked room.";
}

export function choiceDialog(save: Save): Dialog {
  const [a] = otherHeroes(save.hero);
  return {
    lines: withFaces(save, [
      { who: "SABLE", text: "Sign. The posters are already printed in our ink." },
      {
        who: HEROES[a].name,
        face: a,
        text: `If ${subj(save.pronouns)} signs, ${poss(save.pronouns)} nights get cleaner and smaller.`,
      },
      { who: "YOU", text: "Or I build the room and keep the keys." },
    ]),
    choices: [
      {
        label: "SIGN",
        effect: {
          op: "and",
          list: [
            { op: "flag", key: "signed" },
            { op: "song", id: "glass" },
            { op: "step", to: 20 },
            { op: "warp", map: "tower", x: 8, y: 7 },
          ],
        },
      },
      {
        label: "WAVELENGTH",
        effect: {
          op: "and",
          list: [
            { op: "flag", key: "wave" },
            { op: "song", id: "open" },
            { op: "step", to: 21 },
            { op: "warp", map: "loft", x: 8, y: 7 },
          ],
        },
      },
      { label: "NOT YET" },
    ],
  };
}

export function opening(save: Save): Dialog {
  const hero = HEROES[save.hero];
  const [a, b] = otherHeroes(save.hero);
  return {
    lines: withFaces(save, [
      { who: "YOU", text: hero.past },
      {
        who: "YOU",
        text: `${HEROES[a].name} and ${HEROES[b].name} took the other sounds. Same cities. They are not on my side.`,
      },
      { who: "PHONE", text: `NIA: If ${subj(save.pronouns)} can blend two tunes, the Cellar has a door.` },
      { who: "YOU", text: "Same story either way. Learn the fader. Then the city." },
    ]),
  };
}

export function afterGig(gigId: string, save: Save, stars: number): Dialog | null {
  const heroSong = heroGift(save.hero);
  const pack = (ls: Line[], effect?: Effect): Dialog => ({
    lines: withFaces(save, ls),
    effect,
  });

  switch (gigId) {
    case "practice-xf":
      return pack(
        [
          { who: "YOU", text: "The blend held. Nia's DM is still glowing." },
          { who: "YOU", text: "Door's unlocked. High street. Find her." },
        ],
        { op: "and", list: [{ op: "skill", id: "crossfade" }, { op: "step", to: 2 }, { op: "flag", key: "outdoors" }] },
      );
    case "practice-eq":
      return pack([{ who: "KES", text: "You heard the hole and didn't fill it with mud. Lock-In next." }], {
        op: "step",
        to: 6,
      });
    case "practice-filter":
      return pack([{ who: "MARA", text: "The drop landed like a switch. Dalston will want that." }], {
        op: "step",
        to: 9,
      });
    case "cellar":
      return pack(
        [
          { who: "NIA", text: "They're still here. That's the job." },
          { who: "NIA", text: "Kes wants your lows. And take a tune that sounds like you." },
        ],
        {
          op: "and",
          list: [
            { op: "song", id: heroSong },
            { op: "step", to: 4 },
          ],
        },
      );
    case "lockin":
      return pack(
        [
          { who: "YOU", text: "They locked the door and stayed anyway." },
          rivalLine(save, stars),
        ],
        { op: "step", to: 7 },
      );
    case "dalston":
      return pack(
        [
          { who: "YOU", text: "Basement sweat. The coach east is already warm." },
          secondRival(save, stars),
        ],
        { op: "step", to: 10 },
      );
    case "nowland":
      return pack(
        [
          { who: "YOU", text: "A field pretending to be a mainstage. It worked." },
          rivalLine(save, stars),
          secondRival(save, stars),
          { who: "SABLE", text: "Meridian House. We noticed the mud. We'll notice the rest." },
        ],
        { op: "and", list: [{ op: "step", to: 12 }, { op: "flag", key: "metSable" }, { op: "song", id: "kingsland" }] },
      );
    case "bunker":
      return pack(
        [
          { who: "HEX", text: stars >= 2 ? "They nodded. In this room that is applause." : "They did not nod. Learn the swap." },
          { who: "YOU", text: "Los Angeles next. A hangar full of underdogs." },
        ],
        { op: "and", list: [{ op: "step", to: 13 }, { op: "song", id: "warehouse" }] },
      );
    case "hangar":
      return pack(
        [
          { who: "RIOT", text: stars >= 2 ? "They yelled for the right reasons." : "They yelled anyway. Make it on purpose." },
          { who: "YOU", text: "Rio doesn't want purity. It wants motion." },
        ],
        { op: "step", to: 14 },
      );
    case "selva":
      return pack(
        [
          { who: "PERA", text: "The street danced. That is the review." },
          { who: "YOU", text: "Tokyo will not dance for you. Earn the quiet." },
        ],
        { op: "and", list: [{ op: "step", to: 15 }, { op: "song", id: "rua" }] },
      );
    case "circuit":
      return pack(
        [
          { who: "TECH", text: stars >= 2 ? "Quiet means they listened." : "Quiet means you missed. There is a difference." },
          { who: "YOU", text: "Driftwood next. Warmth, if I didn't freeze here." },
        ],
        { op: "and", list: [{ op: "step", to: 16 }, { op: "song", id: "grid" }] },
      );
    case "driftwood":
      return pack(
        [
          { who: "SOL", text: "Sunrise. Nobody left early. Take the long way home." },
          { who: "YOU", text: "Cape Town. Closer to the root than the tower." },
        ],
        { op: "and", list: [{ op: "step", to: 17 }, { op: "song", id: "sunset" }] },
      );
    case "baobab":
      return pack(
        [
          { who: "ELDER", text: "The drum found your kick and sat inside it." },
          { who: "YOU", text: "Double drop. Both filters open. Fader in the middle. Once." },
          { who: "SABLE", text: "Riptide. Miami. Bring the offer a witness." },
        ],
        { op: "and", list: [{ op: "step", to: 18 }, { op: "song", id: "pulse" }, { op: "song", id: "riptide" }, { op: "skill", id: "doubledrop" }] },
      );
    case "riptide":
      return {
        lines: withFaces(save, [
          { who: "YOU", text: "Biggest roar so far. The offer arrives inside it." },
          rivalLine(save, stars),
        ]),
        effect: { op: "step", to: 19 },
      };
    case "glasshall":
      return pack(
        [
          { who: "SABLE", text: "Full achievements. A keycard. A thinner night." },
          { who: "YOU", text: `I made it. I am also the machine I pushed.` },
          { who: "YOU", text: `${subj(save.pronouns, true)} ${verbIs(save.pronouns)} on the poster. The bedroom laptop is still cracked.` },
        ],
        { op: "credits" },
      );
    default:
      if (ARENAS.includes(gigId)) {
        const done = ARENAS.every((id) => save.cleared.includes(id) || id === gigId);
        return pack(
          [
            {
              who: "ROOK",
              text: done
                ? "That's the loop. Talk to me in the loft."
                : `${GIGS[gigId]?.name ?? "Room"} took you. Book the next one.`,
            },
          ],
          done ? { op: "flag", key: "arenasReady" } : undefined,
        );
      }
      return null;
  }
}

export function teachCopy(id: SkillId) {
  const skill = id;
  return `LEARNED ${skill.toUpperCase()}`;
}

