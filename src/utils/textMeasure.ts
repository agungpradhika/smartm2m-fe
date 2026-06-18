export const DEFAULT_FONT =
  "400 14px system-ui, -apple-system, Segoe UI, sans-serif";
export const DEFAULT_BADGE_FONT =
  "600 12px system-ui, -apple-system, Segoe UI, sans-serif";

const createTextMeasurer = () => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  return (text: string, font: string): number => {
    if (!ctx) return text.length * 8;
    ctx.font = font;
    return ctx.measureText(text).width;
  };
};

export const measureText = createTextMeasurer();
