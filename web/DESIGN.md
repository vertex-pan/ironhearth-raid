# Ironhearth Raid v2 Design Direction

- **Design Read:** Interactive 2D cooperative on-chain boss raid app for Gno.land hackathon judges and mobile/desktop players, in a Forest Emerald and Tactical Gold MD3 soft-elevated visual language (synthesized from LokaGamers v5 and SapaJalan v3).
- **Dial:** `ENERGY 3 / RHYTHM 2 / MOTION 2`
  - **ENERGY 3:** Multi-layer vector Boss centerpiece with HP Ghost-Drain bar and reactive Enraged state.
  - **RHYTHM 2:** Borderless MD3 soft-elevated card rhythm with deliberate contrast between the wide Boss stage, auto-collapsing Raider Hero Pill, 4-tile telemetry strip, and connected vertical timeline chronicle.
  - **MOTION 2:** Action-triggered combat choreography (HP Ghost-Drain sweep, trauma shake, slash arc, floating damage popups) with calm supporting surfaces and `prefers-reduced-motion` support.
- **Dual-Theme Palette (max 3 core hues + 1 tactical gold currency/slayer accent, WCAG AA >= 4.5:1):**
  - **Dark Mode (Forest Emerald MD3):** Canvas `#090E17`, Card Surface `linear-gradient(135deg, #0C1815, #11241F)`, Inner Telemetry Pod `#07100E`, Icon Container `#10211D`, Primary Ink `#FFFFFF`, Secondary Ink `#94A3B8`, Primary Emerald `#10B981`, CTA Gradient `#1B4332 -> #2D6A4F` (`#D8F3DC` ink), Enrage/Danger `#FA896B`.
  - **Light Mode (Refined High Contrast):** Canvas `#F4F7F4`, Card Surface `linear-gradient(135deg, #FFFFFF, #F9FBF9)`, Inner Telemetry Pod `#EFF5F1`, Icon Container `#E8F5E9`, Primary Ink `#0F291E`, Secondary Ink `#475569`, Primary Emerald `#1B4332`, CTA Gradient `#1B4332 -> #2D6A4F` (`#FFFFFF` ink), Enrage/Danger `#DC2626`.
  - **Tactical Gold (Strict Scope):** `#F59E0B` / `#FDE68A` on `#1F1A0A` (Dark) and `#B45309` on `#FEF3C7` (Light) used exclusively for GNOT Bounty Pot, ClaimBounty payouts, and Slayer rank/relic highlights.
- **Typography:**
  - `Outfit`: Display headings, Boss names, callsigns, and readable body copy with fluid `clamp()` sizing on mobile.
  - `Chakra Petch`: Tactical HUD labels, HP counters, damage popups, level tags, and aura meters.
  - `JetBrains Mono`: On-chain `g1...` addresses, `#block` heights, and exact `ugnot` values.
- **One-Line Decision Reasons (R-31):**
  - *Why Forest Emerald & Dual-Theme?* Aligns with the user's LokaGamers v5 design language and serves both low-light gaming and bright mobile outdoor readability.
  - *Why MD3 Borderless Soft-Elevated Cards?* Removes harsh box borders so depth reads cleanly through dual-layer ambient shadows and inner telemetry pods.
  - *Why 3-State Responsive Shell + Unified Single-Screen Battle Card (v4.0)?* Merges Boss Stage, HP Ghost-Drain Bar, Aura Chips, Slim Adaptive DNA Strip, Inline Class Picker, and Skill / Architect Siege Controls into one viewport-fitted card, with a `Bounty Vault | Boss Maker` sub-toggle inside the Bounty panel so the Asymmetric Boss Maker Escrow mode introduces zero extra page height or horizontal tabs (`scrollY === 0` across `360x720`, `390x720`, `768px`, and `1366x630`).
  - *Why Custom SVG Artwork & Connected Timeline Rail?* Every Boss, weapon class sigil, and relic badge is domain-specific (no generic Lucide icons or emojis), and combat events read sequentially along a vertical rail like SapaJalan's route timeline.
