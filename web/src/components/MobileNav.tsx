import type { MobileTab } from "../types/arena";

interface MobileNavProps {
  activeTab: MobileTab;
  onSelect: (tab: MobileTab) => void;
  claimableUgnot: number;
}

function NavIcon({ tab }: { tab: MobileTab }) {
  if (tab === "raid") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 3 L19 6 V12 C19 16.5 16 19.8 12 21 C8 19.8 5 16.5 5 12 V6 Z" />
        <path d="M12 8 V16 M9 11.5 H15" strokeLinecap="round" />
      </svg>
    );
  }
  if (tab === "bounty") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="4" y="8" width="16" height="12" rx="2" />
        <path d="M4 12 H20 M10 8 V6 A2 2 0 0 1 14 6 V8" />
        <circle cx="12" cy="15.5" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (tab === "chronicle") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="7" cy="6" r="2" />
        <circle cx="7" cy="12" r="2" />
        <circle cx="7" cy="18" r="2" />
        <path d="M12 6 H19 M12 12 H19 M12 18 H19" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M9 7 H6 A4 4 0 0 0 6 15 H9" strokeLinecap="round" />
      <path d="M15 7 H18 A4 4 0 0 1 18 15 H15" strokeLinecap="round" />
      <path d="M8 11 H16" strokeLinecap="round" />
    </svg>
  );
}

const ITEMS: Array<{ id: MobileTab; label: string }> = [
  { id: "raid", label: "Raid" },
  { id: "bounty", label: "Bounty" },
  { id: "chronicle", label: "Chronicle" },
  { id: "chain", label: "Chain" },
];

export function MobileNav({
  activeTab,
  onSelect,
  claimableUgnot,
}: MobileNavProps) {
  return (
    <nav
      aria-label="Mobile Primary Navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t sm:hidden"
      style={{
        backgroundColor: "var(--bg-nav-bar)",
        borderColor: "var(--divider)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-4 gap-1 px-2 py-1.5">
        {ITEMS.map((item) => {
          const active = activeTab === item.id;
          const hasClaimable = item.id === "bounty" && claimableUgnot > 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={active ? "page" : undefined}
              className="relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold transition-colors"
              style={{
                color: active ? "var(--text-accent)" : "var(--text-secondary)",
              }}
            >
              <span
                className="flex h-7 w-12 items-center justify-center rounded-full transition-colors"
                style={{
                  backgroundColor: active ? "var(--emerald-soft)" : "transparent",
                  color: active ? "var(--emerald)" : "var(--text-secondary)",
                }}
              >
                <NavIcon tab={item.id} />
              </span>
              <span>{item.label}</span>
              {hasClaimable && (
                <span
                  aria-label="Claimable reward ready"
                  className="absolute right-4 top-1.5 h-2 w-2 rounded-full"
                  style={{ backgroundColor: "var(--gold-strong)" }}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
