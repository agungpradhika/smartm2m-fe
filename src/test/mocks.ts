import { vi } from "vitest";

export function stubCanvasMeasureText() {
  const proto = HTMLCanvasElement.prototype;
  const original = proto.getContext;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  proto.getContext = function (this: HTMLCanvasElement, contextId: string, ...args: any[]) {
    if (contextId === "2d") {
      const ctx = original.call(this, contextId, ...args) as CanvasRenderingContext2D | null;
      if (ctx) {
        ctx.measureText = (text: string) => ({ width: text.length * 8 }) as TextMetrics;
      }
      return ctx;
    }
    return original.call(this, contextId, ...args);
  } as typeof proto.getContext;
}

export function stubResizeObserver(width = 500) {
  class MockResizeObserver {
    callback: ResizeObserverCallback;
    constructor(cb: ResizeObserverCallback) {
      this.callback = cb;
    }
    observe(target: Element) {
      this.callback(
        [
          {
            target,
            contentRect: { width, height: 40 } as DOMRectReadOnly,
            borderBoxSize: [],
            contentBoxSize: [],
            devicePixelContentBoxSize: [],
          },
        ],
        this
      );
    }
    unobserve() {}
    disconnect() {}
  }

  vi.stubGlobal("ResizeObserver", MockResizeObserver);
}
