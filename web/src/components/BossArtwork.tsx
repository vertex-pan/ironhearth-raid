import { useEffect, useState } from "react";
import { getBossStageTheme, getBossSvgUrl } from "../lib/bossAssets";
import type { ClassID } from "../types/arena";

export function AnvilShieldLogo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="anvilShieldGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1b4332" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <path
        d="M20 3 L34 8.5 V19.5 C34 28.2 27.9 34.8 20 37 C12.1 34.8 6 28.2 6 19.5 V8.5 Z"
        fill="#0c1815"
        stroke="url(#anvilShieldGrad)"
        strokeWidth="2.4"
      />
      <path
        d="M20 9 C23.2 13.4 25 16.5 22.5 20.8 H17.5 C15 16.5 16.8 13.4 20 9 Z"
        fill="#34d399"
      />
      <path d="M11 22.5 H29 L26.2 27.5 H13.8 Z" fill="#d8f3dc" />
      <rect x="16" y="27.5" width="8" height="3" rx="1" fill="#52b788" />
    </svg>
  );
}

export function ClassWeaponEmblem({
  classId,
  className = "h-6 w-6",
}: {
  classId: ClassID;
  className?: string;
}) {
  if (classId === "vanguard") {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path
          d="M16 3 L27 7 V15.5 C27 22 22 26.8 16 29 C10 26.8 5 22 5 15.5 V7 Z"
          fill="none"
          stroke="#10b981"
          strokeWidth="2.2"
        />
        <path d="M16 8.5 V23.5 M10.5 14.5 H21.5" stroke="#52b788" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (classId === "arcanist") {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <circle cx="16" cy="16" r="10.5" fill="none" stroke="#34d399" strokeWidth="2" />
        <path
          d="M16 6.5 L19.5 13 L25.5 16 L19.5 19 L16 25.5 L12.5 19 L6.5 16 L12.5 13 Z"
          fill="#10b981"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M7 25 L23.5 6 L26 8.5 L12.5 23.5 L16 26.5 L14 28.5 L9.5 24.5 L6.5 27.5 Z"
        fill="#10b981"
      />
      <path d="M9.5 11.5 L20.5 22.5" stroke="#52b788" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function RelicEmblem({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      {name === "Drake Scale" ? (
        <path d="M10 2 L17 7 L14 17 L6 17 L3 7 Z" fill="currentColor" opacity="0.9" />
      ) : name === "Forge Core" ? (
        <polygon points="10,2 17,10 10,18 3,10" fill="currentColor" opacity="0.9" />
      ) : name === "Lich Crown" ? (
        <path d="M3 15 L4 6 L8 10 L10 4 L12 10 L16 6 L17 15 Z" fill="currentColor" />
      ) : (
        <path d="M5 3 L10 17 L15 3 L10 7 Z" fill="currentColor" />
      )}
    </svg>
  );
}

function defaultWaveForArchetype(archetype: string): number {
  switch (archetype) {
    case "golem":
      return 2;
    case "lich":
      return 3;
    case "wyrm":
      return 4;
    default:
      return 1;
  }
}

export function BossThumbnail({
  wave,
  name,
  isMilestone = false,
  className = "h-11 w-[76px] shrink-0 rounded-lg",
}: {
  wave: number;
  name: string;
  isMilestone?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        backgroundColor: "#04070b",
        boxShadow: isMilestone ? "inset 0 0 0 1px rgba(245, 158, 11, 0.55)" : "inset 0 0 0 1px rgba(148, 163, 184, 0.14)",
      }}
    >
      <img
        src={getBossSvgUrl(wave)}
        alt={`Wave ${wave}: ${name}`}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export function BossIllustration({
  wave,
  bossName,
  archetype,
  sundered,
  resonating,
  enraged,
  carapace,
  shieldStacks = 0,
  compact = false,
}: {
  wave?: number;
  bossName?: string;
  archetype: string;
  sundered: boolean;
  resonating: boolean;
  enraged: boolean;
  carapace?: string;
  shieldStacks?: number;
  compact?: boolean;
}) {
  const resolvedWave = wave && wave > 0 ? wave : defaultWaveForArchetype(archetype);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [resolvedWave]);

  const theme = getBossStageTheme(resolvedWave);
  const isMilestone = resolvedWave % 10 === 0;
  const rim = enraged ? "#fa896b" : resonating ? "#34d399" : sundered ? "#f59e0b" : theme.rim;
  const label = bossName ? `Wave ${resolvedWave} ${bossName} illustration` : `Wave ${resolvedWave} boss illustration`;

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${
        compact ? "px-1" : "px-2"
      }`}
    >
      {/* Ambient Act / Enrage Glow */}
      <div
        className={`pointer-events-none absolute inset-0 ${enraged ? "boss-enrage-glow" : ""}`}
        style={{
          background: enraged
            ? "radial-gradient(circle at 50% 52%, rgba(239, 68, 68, 0.34), rgba(220, 38, 38, 0.08) 55%, transparent 78%)"
            : `radial-gradient(circle at 50% 52%, ${theme.glow}, transparent 74%)`,
        }}
        aria-hidden="true"
      />

      {/* Sovereign Milestone Inner Frame */}
      {isMilestone && (
        <div
          className="pointer-events-none absolute inset-1.5 rounded-lg"
          style={{ boxShadow: "inset 0 0 0 1px rgba(245, 158, 11, 0.34)" }}
          aria-hidden="true"
        />
      )}

      {/* Arcane Resonance Rotating Rune Ring */}
      {resonating && (
        <svg
          viewBox="0 0 220 220"
          className="boss-rune-spin pointer-events-none absolute h-[132px] w-[132px] opacity-45 sm:h-[154px] sm:w-[154px]"
          aria-hidden="true"
        >
          <circle cx="110" cy="110" r="96" fill="none" stroke="#34d399" strokeWidth="1.5" strokeDasharray="10 6" />
          <circle cx="110" cy="110" r="82" fill="none" stroke="#10b981" strokeWidth="1" strokeDasharray="4 8" />
        </svg>
      )}

      {/* Adaptive DNA Carapace & Runic Shield Visual Layer */}
      {carapace && carapace !== "genesis" && (
        <svg
          viewBox="0 0 360 180"
          className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
          aria-hidden="true"
          data-carapace={carapace}
        >
          {carapace === "ironplate" && (
            <g opacity="0.88">
              <polygon points="56,64 78,44 90,82 76,120 56,102" fill="#10241e" fillOpacity="0.65" stroke="#52b788" strokeWidth="2.2" />
              <polygon points="304,64 282,44 270,82 284,120 304,102" fill="#10241e" fillOpacity="0.65" stroke="#52b788" strokeWidth="2.2" />
            </g>
          )}
          {carapace === "nullward" && (
            <g opacity="0.82">
              <circle cx="180" cy="90" r="76" fill="none" stroke="#34d399" strokeWidth="1.8" strokeDasharray="10 6" />
              <circle cx="180" cy="90" r="64" fill="none" stroke="#10b981" strokeWidth="1.4" />
              <polygon points="104,90 96,82 88,90 96,98" fill="#34d399" />
              <polygon points="272,90 264,82 256,90 264,98" fill="#34d399" />
            </g>
          )}
          {carapace === "shadowscale" && (
            <g opacity="0.9">
              <polygon points="84,62 52,32 98,42" fill="#1f1a0a" fillOpacity="0.72" stroke="#f59e0b" strokeWidth="2" />
              <polygon points="276,62 308,32 262,42" fill="#1f1a0a" fillOpacity="0.72" stroke="#f59e0b" strokeWidth="2" />
              <polygon points="92,118 58,136 100,132" fill="#1f1a0a" fillOpacity="0.72" stroke="#f59e0b" strokeWidth="2" />
              <polygon points="268,118 302,136 260,132" fill="#1f1a0a" fillOpacity="0.72" stroke="#f59e0b" strokeWidth="2" />
            </g>
          )}
          {shieldStacks > 0 && (
            <path
              d="M110,22 Q180,4 250,22"
              fill="none"
              stroke="#34d399"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          )}
        </svg>
      )}

      {/* Main High-Detail Boss SVG Asset */}
      {!imgError ? (
        <img
          key={resolvedWave}
          src={getBossSvgUrl(resolvedWave)}
          alt={label}
          draggable={false}
          onError={() => setImgError(true)}
          className="boss-enter boss-breathe relative z-[1] h-full w-auto max-w-full select-none object-contain"
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0%, black 13%, black 87%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 13%, black 87%, transparent 100%)",
            filter: enraged
              ? "drop-shadow(0 0 16px rgba(239, 68, 68, 0.52)) contrast(1.08) saturate(1.22)"
              : isMilestone
              ? "drop-shadow(0 0 12px rgba(245, 158, 11, 0.28))"
              : undefined,
          }}
        />
      ) : (
        <svg viewBox="0 0 280 220" className="relative z-[1] h-full w-auto" aria-label={label}>
          <circle cx="140" cy="112" r="86" fill="none" stroke={rim} strokeWidth="2.4" opacity="0.5" />
          <path
            d="M84,78 L112,26 L140,56 L168,26 L196,78 L184,164 L96,164 Z"
            fill="#0c1d18"
            stroke={rim}
            strokeWidth="2.8"
          />
          <circle cx="122" cy="100" r="6" fill={enraged ? "#fa896b" : "#fde68a"} />
          <circle cx="158" cy="100" r="6" fill={enraged ? "#fa896b" : "#fde68a"} />
        </svg>
      )}

      {/* Sundered Corner Fracture Reticle */}
      {sundered && (
        <svg
          viewBox="0 0 480 260"
          className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
          aria-hidden="true"
        >
          <path
            d="M16,38 L16,16 L38,16 M442,16 L464,16 L464,38 M16,222 L16,244 L38,244 M442,244 L464,244 L464,222"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.4"
            opacity="0.72"
          />
        </svg>
      )}

      {/* Enraged Edge Crimson Lightning */}
      {enraged && (
        <svg
          viewBox="0 0 480 260"
          className="pointer-events-none absolute inset-0 z-[2] h-full w-full opacity-80"
          aria-hidden="true"
        >
          <path
            d="M18,52 L44,76 L32,88 L62,114 M462,52 L436,76 L448,88 L418,114 M24,204 L52,182 L42,170 L72,148 M456,204 L428,182 L438,170 L408,148"
            fill="none"
            stroke="#fa896b"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}
