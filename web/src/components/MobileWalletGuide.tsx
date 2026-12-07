import { useEffect, useState } from "react";
import type { ClassID } from "../types/arena";
import { ADENA_DOWNLOAD_URL, buildGnokeyEnlistCmd } from "../lib/adena";
import { realmToGnowebUrl } from "../lib/gnoRpc";

interface MobileWalletGuideProps {
  realmPath: string;
  rpcUrl: string;
  selectedClass: ClassID;
  isPractice: boolean;
  onUsePractice: () => void;
}

export function MobileWalletGuide({
  realmPath,
  rpcUrl,
  selectedClass,
  isPractice,
  onUsePractice,
}: MobileWalletGuideProps) {
  const [copied, setCopied] = useState(false);
  const [showCli, setShowCli] = useState(false);

  const cliCmd = buildGnokeyEnlistCmd(
    realmPath,
    selectedClass,
    "IronRaider",
    rpcUrl
  );

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const handleCopyCli = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(cliCmd);
      } else {
        const ta = document.createElement("textarea");
        ta.value = cliCmd;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      setShowCli(true);
    } catch {
      setShowCli(true);
    }
  };

  return (
    <div
      className="md3-pod min-w-0 max-w-full space-y-2.5 overflow-hidden p-3 text-xs"
      style={{ border: "1px solid var(--divider)" }}
      aria-label="Mobile and No-Extension Wallet Guide"
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="font-hud font-bold" style={{ color: "var(--text-primary)" }}>
          Mobile &amp; No-Extension Guide
        </span>
        <span
          className="font-mono-num max-w-full rounded px-1.5 py-0.5 text-[10px] font-bold whitespace-normal"
          style={{
            backgroundColor: "var(--gold-bg)",
            color: "var(--gold-text)",
          }}
        >
          Adena Mobile: Coming Soon
        </span>
      </div>

      <p className="break-words text-[11px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
        Adena Play Store / App Store apps are still Coming Soon. To sign live{" "}
        <span className="font-mono-num">onyx-1</span> transactions on{" "}
        <strong style={{ color: "var(--text-primary)" }}>Android</strong>, open
        this page in <strong style={{ color: "var(--text-primary)" }}>Mises</strong>,{" "}
        <strong style={{ color: "var(--text-primary)" }}>Kiwi</strong>, or{" "}
        <strong style={{ color: "var(--text-primary)" }}>Firefox</strong> with
        the official Adena extension. On iOS or standard mobile browsers, browse{" "}
        <strong style={{ color: "var(--text-primary)" }}>Onyx Live</strong>{" "}
        read-only or play all v5.0 modes in{" "}
        <strong style={{ color: "var(--text-accent)" }}>Practice Arena</strong>.
      </p>

      <div className="flex flex-wrap gap-2">
        {!isPractice && (
          <button
            type="button"
            onClick={onUsePractice}
            className="cta-emerald min-h-[44px] rounded-xl px-3 py-2 text-xs font-bold"
          >
            Play Practice Arena
          </button>
        )}

        <a
          href={ADENA_DOWNLOAD_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[44px] items-center rounded-xl px-3 py-2 text-xs font-semibold"
          style={{
            backgroundColor: "var(--bg-icon-box)",
            color: "var(--text-accent)",
          }}
        >
          Get Adena (adena.app)
        </a>

        <a
          href={realmToGnowebUrl(realmPath)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[44px] items-center rounded-xl px-3 py-2 text-xs font-semibold"
          style={{
            backgroundColor: "var(--bg-card-start)",
            color: "var(--text-primary)",
            border: "1px solid var(--divider)",
          }}
        >
          Open gnoweb
        </a>

        <button
          type="button"
          onClick={() => {
            void handleCopyCli();
          }}
          className="min-h-[44px] rounded-xl px-3 py-2 font-mono-num text-xs font-semibold"
          style={{
            backgroundColor: copied ? "var(--emerald-soft)" : "var(--bg-card-start)",
            color: copied ? "var(--emerald)" : "var(--text-secondary)",
            border: "1px solid var(--divider)",
          }}
        >
          {copied ? "Copied CLI!" : "Copy gnokey CLI"}
        </button>
      </div>

      {showCli && (
        <pre
          className="break-all whitespace-pre-wrap rounded-lg p-2 font-mono-num text-[10px]"
          style={{
            backgroundColor: "var(--bg-card-start)",
            color: "var(--text-accent)",
            border: "1px solid var(--divider)",
          }}
        >
          {cliCmd}
        </pre>
      )}
    </div>
  );
}
