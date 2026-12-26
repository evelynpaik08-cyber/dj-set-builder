// What each DJ's setup can do, so a tip never names a control they don't have.
// A control counts as missing when its maker's pages didn't confirm it.

export type Control =
  | "filter"
  | "echo"
  | "reverb"
  | "roll"
  | "beat-jump"
  | "key-shift"
  /** A separate knob for the mid EQ. Some small boards only have low and high. */
  | "mid-eq"
  | "smart-fader"
  | "noise";

export type Software = "rekordbox" | "Serato" | "djay" | "Traktor" | "VirtualDJ" | "DJUCED";

type Board = {
  name: string;
  /** The first one is the usual choice. */
  software: Software[];
  controls: Control[];
  /** Has a Beat FX section, with a knob or buttons for the effect's timing. */
  beatFx?: true;
  /** What's printed on the filter knob, if we checked. */
  filterLabel?: "CFX" | "FILTER";
  /** Has a SMART CFX button, which stops the CFX knob from being a plain filter. */
  smartCfx?: true;
};

const BASIC_FX: Control[] = ["filter", "echo", "reverb"];
const PIONEER: Control[] = [...BASIC_FX, "mid-eq", "roll", "beat-jump", "key-shift", "noise"];

export const BOARDS = {
  "ddj-flx4": {
    name: "DDJ-FLX4",
    filterLabel: "CFX",
    software: ["rekordbox", "Serato", "djay", "Traktor"],
    controls: [...PIONEER, "smart-fader"],
    beatFx: true,
    smartCfx: true,
  },
  "ddj-flx2": {
    name: "DDJ-FLX2",
    filterLabel: "CFX",
    software: ["rekordbox", "Serato", "djay", "Traktor"],
    controls: ["filter", "echo", "mid-eq", "roll", "noise", "smart-fader"],
  },
  "ddj-400": {
    name: "DDJ-400",
    filterLabel: "FILTER",
    software: ["rekordbox"],
    controls: PIONEER,
    beatFx: true,
  },
  "ddj-flx6": {
    name: "DDJ-FLX6 / FLX6-GT",
    filterLabel: "FILTER",
    software: ["rekordbox", "Serato", "VirtualDJ", "Traktor"],
    controls: PIONEER,
    beatFx: true,
  },
  "ddj-grv6": {
    name: "DDJ-GRV6",
    software: ["rekordbox", "Serato", "djay"],
    controls: PIONEER,
    beatFx: true,
  },
  "ddj-rev1": {
    name: "DDJ-REV1",
    software: ["Serato"],
    controls: [...BASIC_FX, "mid-eq", "roll", "beat-jump"],
  },
  "mixtrack-pro-fx": {
    name: "Numark Mixtrack Pro FX",
    software: ["Serato"],
    controls: [...BASIC_FX, "mid-eq"],
  },
  "mixtrack-platinum-fx": {
    name: "Numark Mixtrack Platinum FX",
    software: ["Serato"],
    controls: [...BASIC_FX, "mid-eq"],
  },
  "party-mix-2": {
    name: "Numark Party Mix MKII",
    software: ["Serato", "djay", "VirtualDJ"],
    controls: ["filter"],
  },
  "inpulse-200-mk2": {
    name: "Hercules Inpulse 200 MK2",
    software: ["Serato", "DJUCED"],
    controls: ["filter"],
  },
  "inpulse-300-mk2": {
    name: "Hercules Inpulse 300 MK2",
    software: ["Serato", "DJUCED"],
    controls: [...BASIC_FX, "mid-eq", "roll", "beat-jump"],
  },
  "inpulse-500": {
    name: "Hercules Inpulse 500",
    software: ["Serato", "DJUCED"],
    controls: [...BASIC_FX, "mid-eq", "roll", "beat-jump"],
  },
  "traktor-s2-mk3": {
    name: "Traktor Kontrol S2 MK3",
    software: ["Traktor"],
    controls: ["filter", "mid-eq"],
  },
  "traktor-mx2": {
    name: "Traktor MX2",
    software: ["Traktor"],
    controls: [...BASIC_FX, "mid-eq", "roll"],
  },
} satisfies Record<string, Board>;

export type BoardId = keyof typeof BOARDS;

export function isBoard(value: string): value is BoardId {
  return Object.hasOwn(BOARDS, value);
}

/** The setup to write tips for. */
export type Gear = {
  controls: ReadonlySet<Control>;
  /** Null when we don't know it, so tips use general words. */
  software: Software | null;
  beatFx: boolean;
  smartCfx: boolean;
  /** What to call the filter knob, using the name printed on it when we know it. */
  filterKnob: string;
};

/** These work the way the tips describe only in rekordbox. */
const REKORDBOX_ONLY: Control[] = ["smart-fader", "noise", "key-shift"];

export function gearFor(id: BoardId, software?: Software): Gear {
  const board: Board = BOARDS[id];
  const used = software ?? board.software[0];
  return {
    controls: new Set(
      board.controls.filter((c) => used === "rekordbox" || !REKORDBOX_ONLY.includes(c)),
    ),
    software: used,
    beatFx: board.beatFx ?? false,
    smartCfx: board.smartCfx ?? false,
    filterKnob: board.filterLabel ? `${board.filterLabel} knob` : "filter knob",
  };
}

/**
 * For a board that isn't on the list, or before the person has picked one.
 * Tips use only faders, low and high EQ, loops, hot cues and jog wheels, plus
 * whatever controls the person has ticked.
 */
export function otherGear(ticked: Control[] = []): Gear {
  return {
    controls: new Set(ticked),
    software: null,
    beatFx: false,
    smartCfx: false,
    filterKnob: "filter knob",
  };
}

/** What someone says they play on. */
export type GearChoice = {
  board: BoardId | "other";
  software?: Software;
  /** For a board that isn't on the list: the controls it has. */
  ticked?: Control[];
};

/** Leave the choice out before anyone has picked a board. */
export function chosenGear(choice?: GearChoice): Gear {
  if (!choice || choice.board === "other") return otherGear(choice?.ticked);
  return gearFor(choice.board, choice.software);
}
