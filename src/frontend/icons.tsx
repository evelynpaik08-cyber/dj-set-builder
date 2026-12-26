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
