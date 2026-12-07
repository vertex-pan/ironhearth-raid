import { normalizeWave } from "./bossRoster";

export interface ActStageTheme {
  act: number;
  glow: string;
  rim: string;
}

export const ACT_STAGE_THEMES: Record<number, ActStageTheme> = {
  1: { act: 1, glow: "rgba(234, 88, 12, 0.24)", rim: "#ea580c" },
  2: { act: 2, glow: "rgba(239, 68, 68, 0.26)", rim: "#f59e0b" },
  3: { act: 3, glow: "rgba(34, 197, 94, 0.24)", rim: "#22c55e" },
  4: { act: 4, glow: "rgba(6, 182, 212, 0.26)", rim: "#06b6d4" },
  5: { act: 5, glow: "rgba(245, 158, 11, 0.26)", rim: "#f59e0b" },
  6: { act: 6, glow: "rgba(56, 189, 248, 0.26)", rim: "#38bdf8" },
  7: { act: 7, glow: "rgba(192, 132, 252, 0.26)", rim: "#c084fc" },
  8: { act: 8, glow: "rgba(45, 212, 191, 0.24)", rim: "#2dd4bf" },
  9: { act: 9, glow: "rgba(232, 121, 249, 0.26)", rim: "#e879f9" },
  10: { act: 10, glow: "rgba(16, 185, 129, 0.28)", rim: "#10b981" },
};

export function getBossSvgUrl(wave: number): string {
  const w = normalizeWave(wave);
  const pad = String(w).padStart(3, "0");
  return `${import.meta.env.BASE_URL}bosses/wave-${pad}.svg`;
}

export function getBossStageTheme(wave: number): ActStageTheme {
  const w = normalizeWave(wave);
  const act = Math.floor((w - 1) / 10) + 1;
  return ACT_STAGE_THEMES[act] || ACT_STAGE_THEMES[1];
}
