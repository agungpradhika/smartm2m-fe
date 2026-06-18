import { describe, it, expect, beforeAll } from "vitest";
import { computeVisibleEmails } from "../EmailCellUnsolved";
import { stubCanvasMeasureText } from "../../../test/mocks";

const FONTS = {
  text: "400 14px sans-serif",
  badge: "600 12px sans-serif",
};

describe("computeVisibleEmails", () => {
  beforeAll(() => {
    stubCanvasMeasureText();
  });

  describe("empty input", () => {
    it("returns empty mode for empty array", () => {
      const result = computeVisibleEmails([], 300, FONTS);
      expect(result.mode).toBe("empty");
      expect(result.visible).toEqual([]);
      expect(result.remaining).toBe(0);
    });

    it("returns empty mode for null-ish input", () => {
      const result = computeVisibleEmails(
        null as unknown as string[],
        300,
        FONTS
      );
      expect(result.mode).toBe("empty");
    });

    it("returns empty mode for undefined input", () => {
      const result = computeVisibleEmails(
        undefined as unknown as string[],
        300,
        FONTS
      );
      expect(result.mode).toBe("empty");
    });
  });

  describe("single email", () => {
    it("returns single mode with one email when only one email provided", () => {
      const result = computeVisibleEmails(["a@test.com"], 500, FONTS);
      expect(result.mode).toBe("single");
      expect(result.visible).toEqual(["a@test.com"]);
      expect(result.remaining).toBe(0);
    });

    it("returns single mode even when the email is very long", () => {
      const longEmail =
        "very-long-email-address-for-testing@example-company-domain.com";
      const result = computeVisibleEmails([longEmail], 50, FONTS);
      expect(result.mode).toBe("single");
      expect(result.visible).toEqual([longEmail]);
      expect(result.remaining).toBe(0);
    });
  });

  describe("zero or invalid width", () => {
    it("returns single mode when width is 0", () => {
      const result = computeVisibleEmails(
        ["a@test.com", "b@test.com"],
        0,
        FONTS
      );
      expect(result.mode).toBe("single");
      expect(result.visible).toEqual(["a@test.com"]);
      expect(result.remaining).toBe(1);
    });

    it("returns single mode when width is negative", () => {
      const result = computeVisibleEmails(
        ["a@test.com", "b@test.com"],
        -100,
        FONTS
      );
      expect(result.mode).toBe("single");
      expect(result.visible).toEqual(["a@test.com"]);
      expect(result.remaining).toBe(1);
    });

    it("returns single mode when width is NaN", () => {
      const result = computeVisibleEmails(
        ["a@test.com", "b@test.com"],
        NaN,
        FONTS
      );
      expect(result.mode).toBe("single");
      expect(result.visible).toEqual(["a@test.com"]);
      expect(result.remaining).toBe(1);
    });
  });

  describe("multi mode", () => {
    it("fits two short emails with enough width", () => {
      // Each email "a@t.co" = 6 chars * 8 = 48px
      // Separator ", " = 2 chars * 8 = 16px
      // Total: 48 + 16 + 48 = 112px
      const result = computeVisibleEmails(
        ["a@t.co", "b@t.co"],
        200,
        FONTS
      );
      expect(result.mode).toBe("multi");
      expect(result.visible).toEqual(["a@t.co", "b@t.co"]);
      expect(result.remaining).toBe(0);
    });

    it("shows badge when not all emails fit in multi mode", () => {
      const emails = [
        "a@test.com",
        "b@test.com",
        "c@test.com",
        "d@test.com",
        "e@test.com",
      ];
      const result = computeVisibleEmails(emails, 300, FONTS);
      expect(result.visible.length).toBeGreaterThanOrEqual(2);
      expect(result.visible.length).toBeLessThan(emails.length);
      expect(result.remaining).toBe(emails.length - result.visible.length);
      expect(result.mode).toBe("multi");
    });

    it("fits all emails when width is very large", () => {
      const emails = ["a@t.co", "b@t.co", "c@t.co"];
      const result = computeVisibleEmails(emails, 5000, FONTS);
      expect(result.mode).toBe("multi");
      expect(result.visible).toEqual(emails);
      expect(result.remaining).toBe(0);
    });
  });

  describe("single + badge mode", () => {
    it("falls back to single mode when only one email fits", () => {
      const emails = ["a@test.com", "b@test.com"];
      const result = computeVisibleEmails(emails, 100, FONTS);
      expect(result.mode).toBe("single");
      expect(result.visible).toEqual(["a@test.com"]);
      expect(result.remaining).toBe(1);
    });

    it("shows correct remaining count for many emails in single mode", () => {
      const emails = [
        "a@test.com",
        "b@test.com",
        "c@test.com",
        "d@test.com",
      ];
      const result = computeVisibleEmails(emails, 50, FONTS);
      expect(result.mode).toBe("single");
      expect(result.visible).toHaveLength(1);
      expect(result.remaining).toBe(3);
    });
  });

  describe("edge cases", () => {
    it("handles empty string email", () => {
      const result = computeVisibleEmails([""], 300, FONTS);
      expect(result.mode).toBe("single");
      expect(result.visible).toEqual([""]);
      expect(result.remaining).toBe(0);
    });

    it("handles duplicate emails", () => {
      const result = computeVisibleEmails(
        ["dup@test.com", "dup@test.com", "unique@test.com"],
        5000,
        FONTS
      );
      expect(result.mode).toBe("multi");
      expect(result.visible).toHaveLength(3);
      expect(result.remaining).toBe(0);
    });

    it("handles special characters in emails", () => {
      const emails = [
        "user+tag@domain.com",
        "name.surname@company.co.uk",
      ];
      const result = computeVisibleEmails(emails, 5000, FONTS);
      expect(result.mode).toBe("multi");
      expect(result.visible).toEqual(emails);
      expect(result.remaining).toBe(0);
    });

    it("handles ten emails with large width", () => {
      const emails = Array.from({ length: 10 }, (_, i) =>
        String.fromCharCode(97 + i) + "@a.com"
      );
      const result = computeVisibleEmails(emails, 5000, FONTS);
      expect(result.mode).toBe("multi");
      expect(result.visible).toHaveLength(10);
      expect(result.remaining).toBe(0);
    });

    it("handles ten emails with tiny width", () => {
      const emails = Array.from({ length: 10 }, (_, i) =>
        String.fromCharCode(97 + i) + "@a.com"
      );
      const result = computeVisibleEmails(emails, 30, FONTS);
      expect(result.mode).toBe("single");
      expect(result.visible).toHaveLength(1);
      expect(result.remaining).toBe(9);
    });
  });

  describe("remaining count accuracy", () => {
    it("remaining equals total minus visible length", () => {
      const emails = ["a@b.co", "c@d.co", "e@f.co", "g@h.co"];
      const result = computeVisibleEmails(emails, 5000, FONTS);
      expect(result.remaining).toBe(emails.length - result.visible.length);
    });

    it("remaining is 0 when all emails are visible", () => {
      const emails = ["a@b.co"];
      const result = computeVisibleEmails(emails, 5000, FONTS);
      expect(result.remaining).toBe(0);
    });
  });
});
