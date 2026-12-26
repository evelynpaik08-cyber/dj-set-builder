import { BOARDS, isBoard, type BoardId, type Control, type GearChoice, type Software } from "@/brain/gear";
import { BoardIcon } from "./icons";
import { HeaderPanel } from "./Stage";

const PANEL = "your-board";

/** What tips can use on a board that isn't on the list. */
const EXTRAS: Partial<Record<Control, string>> = {
  filter: "Filter knob",
  "mid-eq": "Mid EQ knob",
  echo: "Echo",
  reverb: "Reverb",
  roll: "Loop roll",
  "beat-jump": "Beat jump",
  "key-shift": "Key shift",
};

const field = "h-11 cursor-pointer rounded bg-black px-2.5 text-base text-ink md:h-9 md:text-[15px]";

type BoardProps = { gear?: GearChoice; onPick: (gear: GearChoice) => void; className: string };

function BoardSelect({ gear, onPick, className }: BoardProps) {
  return (
    <select
      aria-label="Your board"
      value={gear?.board ?? ""}
      onChange={({ target: { value } }) => onPick({ board: isBoard(value) ? value : "other" })}
      className={`${field} ${className}`}
    >
      <option value="" disabled>
        Pick your board
      </option>
      {(Object.keys(BOARDS) as BoardId[]).map((id) => (
        <option key={id} value={id}>
          {BOARDS[id].name}
        </option>
      ))}
      <option value="other">Another board</option>
    </select>
  );
}

/** Asks once, under the first set. After that, the board is behind the button in the header. */
export function AskGear({ onPick, onSkip }: { onPick: (gear: GearChoice) => void; onSkip: () => void }) {
  return (
    <section
      aria-label="Your board"
      className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 bg-key px-4 py-2 text-[15px] text-ink max-md:mt-6 md:px-6 md:py-1.5"
    >
      <p className="max-md:w-full">Which board do you use? Tips will name its controls.</p>
      <BoardSelect
        onPick={(gear) => {
          onPick(gear);
          // Nothing is known about another board yet, so ask what it has.
          if (gear.board === "other") document.getElementById(PANEL)?.showPopover();
        }}
        className="min-w-0 max-md:flex-1 md:w-64"
      />
      <button
        type="button"
        onClick={onSkip}
        className="h-11 cursor-pointer px-2 text-ink-soft transition-colors duration-150 hover:text-ink md:h-9"
      >
        Not now
      </button>
    </section>
  );
}

/** A small button in the header that opens the board, its software and its controls. */
export function GearButton({ gear, onPick }: Omit<BoardProps, "className">) {
  const software: Software[] = gear && gear.board !== "other" ? BOARDS[gear.board].software : [];
  const ticked = gear?.ticked ?? [];
  return (
    <>
      <button
        type="button"
        popoverTarget={PANEL}
        aria-label="Your board"
        title="Your board"
        className="-mx-1 grid h-10 cursor-pointer place-items-center px-1 text-ink transition-colors duration-150 hover:text-ink-soft [&_svg]:size-5"
      >
        <BoardIcon />
      </button>
      <HeaderPanel id={PANEL} label="Your board">
        <h2 className="text-lg font-bold text-ink">Your board</h2>
        <p className="mt-1 text-pretty">Tips only use controls that your board has. Mixes you rated stay when they can.</p>
        <BoardSelect gear={gear} onPick={onPick} className="mt-3 w-full" />
        {gear && software.length > 1 && (
          <label className="mt-4 block">
            Software
            <select
              value={gear.software ?? software[0]}
              onChange={({ target: { value } }) => onPick({ ...gear, software: software.find((name) => name === value) })}
              className={`${field} mt-1 block w-full`}
            >
              {software.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        )}
        {gear?.board === "other" && (
          <fieldset className="mt-4">
            <legend>Tick what your board has. Each one unlocks more mixes.</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-x-4">
              {(Object.keys(EXTRAS) as Control[]).map((control) => (
                <label key={control} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-ink md:min-h-8">
                  <input
                    type="checkbox"
                    checked={ticked.includes(control)}
                    onChange={() =>
                      onPick({
                        ...gear,
                        ticked: ticked.includes(control) ? ticked.filter((other) => other !== control) : [...ticked, control],
                      })
                    }
                    className="size-4 shrink-0 cursor-pointer accent-ink"
                  />
                  {EXTRAS[control]}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </HeaderPanel>
    </>
  );
}
