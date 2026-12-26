import type { ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const CheckIcon = () => (
  <Icon>
    <path d="m4 10.5 4 4 8-9" />
  </Icon>
);

export const ArrowIcon = () => (
  <Icon>
    <path d="M2 10h15M12.5 5.5 17 10l-4.5 4.5" />
  </Icon>
);

export const PlusIcon = () => (
  <Icon>
    <path d="M10 4v12M4 10h12" />
  </Icon>
);

/** A DJ board: two decks with faders between them. */
export const BoardIcon = () => (
  <Icon>
    <path d="M1.5 4.5h17v11h-17z" />
    <circle cx="5.5" cy="10" r="2" />
    <circle cx="14.5" cy="10" r="2" />
    <path d="M10 7v6" />
  </Icon>
);

export const SwitchIcon = () => (
  <Icon>
    <path d="M3.5 7h12M12.5 4l3 3-3 3M16.5 13h-12M7.5 10l-3 3 3 3" />
  </Icon>
);

export const UndoIcon = () => (
  <Icon>
    <path d="M7.5 3.5 4 7l3.5 3.5M4 7h7.5a4.5 4.5 0 0 1 0 9H7" />
  </Icon>
);

export const MoreIcon = () => (
  <Icon>
    <path d="m6 4 9 6-9 6z" fill="currentColor" stroke="none" />
  </Icon>
);

export const ShuffleIcon = () => (
  <Icon>
    <path d="M2.5 6H6l7 8.5h4M2.5 14.5H6l2-2.5M11 8.5 13 6h4M14.5 3l3 3-3 3M14.5 11.5l3 3-3 3" />
  </Icon>
);

/** A padlock: solid and shut, or an outline with its bar lifted. */
export const LockIcon = ({ shut }: { shut: boolean }) => (
  <Icon>
    <path d="M4.5 9.5h11v7h-11z" fill={shut ? "currentColor" : "none"} />
    <path d={shut ? "M7 9.5V6.5a3 3 0 0 1 6 0v3" : "M7 9.5V5a3 3 0 0 1 6 0v1"} />
  </Icon>
);

/** Marks a mix that needs work. */
export const FlagIcon = ({ on = true }: { on?: boolean }) => (
  <Icon>
    <path d="M5 18V2.5M5 3h11l-2.75 4L16 11H5" fill={on ? "currentColor" : "none"} />
  </Icon>
);

export const EditIcon = () => (
  <Icon>
    <path d="M4 16v-3L13 4l3 3-9 9zM11 6l3 3" />
  </Icon>
);

/** The handle for dragging a song. */
export const DragIcon = () => (
  <Icon>
    <path d="M4 6h12M4 10h12M4 14h12" />
  </Icon>
);

export const BackIcon = () => (
  <Icon>
    <path d="m14.5 3.5-10 6.5 10 6.5z" fill="currentColor" stroke="none" />
  </Icon>
);
