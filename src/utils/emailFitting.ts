import { measureText } from "./textMeasure";

const BADGE_PAD_X = 6;
const BADGE_BORDER = 2;
const BADGE_GAP = 8;

export type FitResult =
  | { mode: "empty"; visible: []; remaining: 0 }
  | { mode: "single" | "multi"; visible: string[]; remaining: number };

export const computeVisibleEmails = (
  emails: string[],
  width: number,
  fonts: { text: string; badge: string }
): FitResult => {
  if (!emails || emails.length === 0)
    return { mode: "empty", visible: [], remaining: 0 };

  if (width <= 0 || Number.isNaN(width)) {
    return {
      mode: "single",
      visible: [emails[0]],
      remaining: emails.length - 1,
    };
  }

  const separatorWidth = measureText(", ", fonts.text);
  const emailWidths = emails.map((email) =>
    measureText(email ?? "", fonts.text)
  );

  const badgeWidthFor = (remaining: number) => {
    if (remaining <= 0) return 0;
    const textWidth = measureText(`+${remaining}`, fonts.badge);
    return BADGE_GAP + textWidth + BADGE_PAD_X * 2 + BADGE_BORDER;
  };

  let used = 0;
  let fits = 0;

  for (let i = 0; i < emails.length; i += 1) {
    const nextWidth = used + emailWidths[i] + (i > 0 ? separatorWidth : 0);
    const remaining = emails.length - (i + 1);
    const withBadge =
      nextWidth + (remaining > 0 ? badgeWidthFor(remaining) : 0);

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
      visible: emails.slice(0, fits),
      remaining: emails.length - fits,
    };
  }

  return { mode: "single", visible: [emails[0]], remaining: emails.length - 1 };
};
