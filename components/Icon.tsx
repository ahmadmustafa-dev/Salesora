export type IconName =
  | "overview"
  | "discover"
  | "outreach"
  | "meetings"
  | "pipeline"
  | "workspace"
  | "insights"
  | "ask"
  | "more"
  | "arrowRight"
  | "close"
  | "plus"
  | "trash"
  | "check"
  | "reset"
  | "menu"
  | "users"
  | "copy"
  | "kanban"
  | "list"
  | "shield"
  | "chevronDown";

export default function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
  };

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...common}
    >
      {name === "overview" && (
        <>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </>
      )}
      {name === "discover" && (
        <>
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.5 4.5" />
        </>
      )}
      {name === "outreach" && (
        <>
          <path d="M5 19 19 5" />
          <path d="M8 5h11v11" />
        </>
      )}
      {name === "meetings" && (
        <>
          <rect x="3.5" y="5" width="17" height="16" rx="2" />
          <path d="M7.5 3v4M16.5 3v4M3.5 9.5h17" />
          <path d="m9 15 2 2 4-4" />
        </>
      )}
      {name === "pipeline" && (
        <>
          <path d="M4 20V11M10 20V5M16 20v-7M22 20V8" />
          <path d="M2 20.5h21" />
        </>
      )}
      {name === "workspace" && (
        <>
          <rect x="3" y="6" width="18" height="14" rx="2" />
          <path d="M8 6V4h8v2M3 11h18M10 11v2h4v-2" />
        </>
      )}
      {name === "insights" && (
        <>
          <path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4" />
          <path d="m6 6 2.8 2.8m6.4 6.4L18 18m0-12-2.8 2.8m-6.4 6.4L6 18" />
          <circle cx="12" cy="12" r="2" />
        </>
      )}
      {name === "ask" && (
        <>
          <path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 8.8 8.8 0 0 1-4-.95L3 20l.95-4.45A8.4 8.4 0 0 1 3.5 11.5 8.5 8.5 0 1 1 20.5 11.5Z" />
          <path d="M9.6 9a2.45 2.45 0 1 1 4.32 1.58c-.8.84-1.92 1.1-1.92 2.42M12 16.5h.01" />
        </>
      )}
      {name === "more" && (
        <>
          <circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" />
        </>
      )}
      {name === "arrowRight" && <path d="M4 12h15m-6-6 6 6-6 6" />}
      {name === "close" && <path d="m6 6 12 12M18 6 6 18" />}
      {name === "plus" && <path d="M12 5v14M5 12h14" />}
      {name === "trash" && (
        <>
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
        </>
      )}
      {name === "check" && <path d="m5 12.5 4.5 4.5L19 7.5" />}
      {name === "reset" && (
        <>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </>
      )}
      {name === "menu" && <path d="M4 7h16M4 12h16M4 17h16" />}
      {name === "users" && (
        <>
          <circle cx="9" cy="8.5" r="3" />
          <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
          <circle cx="17" cy="9.5" r="2.2" />
          <path d="M16 19a4 4 0 0 1 4.5-3.95" />
        </>
      )}
      {name === "copy" && (
        <>
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </>
      )}
      {name === "kanban" && (
        <>
          <rect x="3" y="4" width="5" height="14" rx="1" />
          <rect x="10" y="4" width="5" height="10" rx="1" />
          <rect x="17" y="4" width="4" height="16" rx="1" />
        </>
      )}
      {name === "list" && (
        <>
          <path d="M9 6h11M9 12h11M9 18h11" />
          <circle cx="4.5" cy="6" r="1" fill="currentColor" stroke="none" />
          <circle cx="4.5" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="4.5" cy="18" r="1" fill="currentColor" stroke="none" />
        </>
      )}
      {name === "shield" && <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Z" />}
      {name === "chevronDown" && <path d="m6 9 6 6 6-6" />}
    </svg>
  );
}
