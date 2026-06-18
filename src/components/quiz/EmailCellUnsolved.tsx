import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useElementWidth } from "../../hooks/useElementWidth";
import { DEFAULT_FONT, DEFAULT_BADGE_FONT } from "../../utils/textMeasure";
import { computeVisibleEmails } from "../../utils/emailFitting";
import type { EmailCellProps } from "../../types/email";

export type { EmailCellProps };

export const EmailCellUnsolved: React.FC<EmailCellProps> = ({ emails }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(containerRef);
  const [fonts, setFonts] = useState({ text: DEFAULT_FONT, badge: DEFAULT_BADGE_FONT });

  useLayoutEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const styles = window.getComputedStyle(node);
    const family = styles.fontFamily || "sans-serif";
    setFonts({
      text: `${styles.fontWeight || "400"} ${styles.fontSize || "14px"} ${family}`,
      badge: `600 12px ${family}`,
    });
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
