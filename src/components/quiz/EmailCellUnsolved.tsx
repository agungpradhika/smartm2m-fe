import React, { useLayoutEffect, useMemo, useRef, useState } from "react";

export type EmailCellProps = {
  emails: string[];
};

type FitResult =
  | { mode: "empty"; visible: []; remaining: 0 }
  | { mode: "single" | "multi"; visible: string[]; remaining: number };

const DEFAULT_FONT = "400 14px system-ui, -apple-system, Segoe UI, sans-serif";
const DEFAULT_BADGE_FONT = "600 12px system-ui, -apple-system, Segoe UI, sans-serif";
const BADGE_PAD_X = 6; // padding kiri-kanan badge
const BADGE_BORDER = 2;
const BADGE_GAP = 8; // jarak antara teks email dan badge jika ada

const createTextMeasurer = () => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    console.warn(
      "EmailCell: Canvas 2D context unavailable — falling back to character-count estimation."
    );
  }
  return (text: string, font: string) => {
    if (!ctx) return text.length * 8;
    ctx.font = font;
    return ctx.measureText(text).width;
  };
};

const measureText = createTextMeasurer();

// Fungsi inti: dari lebar + font, tentukan mana yang tampil dan mana yang masuk badge.
export const computeVisibleEmails = (
  emails: string[],
  width: number,
  fonts: { text: string; badge: string }
): FitResult => {
  if (!emails || !Array.isArray(emails) || emails.length === 0)
    return { mode: "empty", visible: [], remaining: 0 };
  if (width <= 0 || Number.isNaN(width)) {
    return { mode: "single", visible: [emails[0]], remaining: emails.length - 1 };
  }

  const separatorWidth = measureText(", ", fonts.text);
  const safeEmails = emails.map((e) => (typeof e === "string" ? e : String(e ?? "")));
  const emailWidths = safeEmails.map((email) => measureText(email, fonts.text));

  // Lebar badge tergantung sisa item; sertakan padding, border, dan gap dari teks.
  const badgeWidthFor = (remaining: number) => {
    if (remaining <= 0) return 0;
    const textWidth = measureText(`+${remaining}`, fonts.badge);
    return BADGE_GAP + textWidth + BADGE_PAD_X * 2 + BADGE_BORDER;
  };

  let used = 0;
  let fits = 0;

  for (let i = 0; i < safeEmails.length; i += 1) {
    const nextWidth = used + emailWidths[i] + (i > 0 ? separatorWidth : 0);
    const remaining = safeEmails.length - (i + 1);
    const withBadge = nextWidth + (remaining > 0 ? badgeWidthFor(remaining) : 0);

    if (withBadge <= width) {
      used = nextWidth;
      fits = i + 1;
    } else {
      break;
    }
  }

  if (fits >= 2) {
    return {
      mode: "multi",
      visible: safeEmails.slice(0, fits),
      remaining: safeEmails.length - fits,
    };
  }

  return { mode: "single", visible: [safeEmails[0]], remaining: safeEmails.length - 1 };
};

export const EmailCellUnsolved: React.FC<EmailCellProps> = ({ emails }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [fonts, setFonts] = useState({ text: DEFAULT_FONT, badge: DEFAULT_BADGE_FONT });

  useLayoutEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    // Sinkronisasi info font agar pengukuran canvas sesuai teks yang dirender.
    const syncFonts = () => {
      const styles = window.getComputedStyle(node);
      const family = styles.fontFamily || "sans-serif";
      setFonts({
        text: `${styles.fontWeight || "400"} ${styles.fontSize || "14px"} ${family}`,
        badge: `600 12px ${family}`,
      });
    };

    syncFonts();
    // Amati perubahan lebar untuk hitung ulang tanpa reflow berat.
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setWidth(Math.max(0, Math.floor(entry.contentRect.width)));
    });
    ro.observe(node);

    return () => {
      ro.disconnect();
    };
  }, []);

  const fit = useMemo(
    () => computeVisibleEmails(emails, width, fonts),
    [emails, width, fonts]
  );

  if (fit.mode === "empty") {
    return (
      <div className="email-cell" ref={containerRef}>
        <span className="email-cell__empty">-</span>
      </div>
    );
  }

  const tooltipText = emails.join(", ");
  const isSingle = fit.mode === "single";
  const visible = fit.visible;

  return (
    <div className="email-cell" ref={containerRef}>
      <div className="email-cell__row">
        <div className="email-cell__list">
          {isSingle ? (
            // Hanya satu yang muat: boleh ellipsis.
            <span className="email-cell__single" title={visible[0]}>
              {visible[0]}
            </span>
          ) : (
            // Banyak yang muat: tampilkan semua yang terlihat, dipisah koma.
            <span className="email-cell__multi">
              {visible.map((email, idx) => {
                const isLast = idx === visible.length - 1;
                return (
                  <span className="email-cell__item" key={`${email}-${idx}`}>
                    {email}
                    {!isLast ? ", " : ""}
                  </span>
                );
              })}
            </span>
          )}
        </div>
        {fit.remaining > 0 ? (
          <span
            className="email-cell__badge"
            role="status"
            aria-label={`Show ${fit.remaining} more emails: ${tooltipText}`}
            title={tooltipText}
          >
            +{fit.remaining}
            {/* Tooltip daftar lengkap saat hover/fokus */}
            <span className="email-cell__tooltip">{tooltipText}</span>
          </span>
        ) : null}
      </div>
    </div>
  );
};
