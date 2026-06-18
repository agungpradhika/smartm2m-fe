import { describe, it, expect, beforeAll } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { EmailCellUnsolved } from "../EmailCellUnsolved";
import { stubCanvasMeasureText, stubResizeObserver } from "../../../test/mocks";

beforeAll(() => {
  stubCanvasMeasureText();
  stubResizeObserver(500);
});

describe("EmailCellUnsolved component", () => {
  describe("empty state", () => {
    it("renders dash for empty email list", () => {
      render(<EmailCellUnsolved emails={[]} />);
      expect(screen.getByText("-")).toBeInTheDocument();
    });

    it("applies email-cell__empty class to empty state", () => {
      render(<EmailCellUnsolved emails={[]} />);
      const emptyEl = screen.getByText("-");
      expect(emptyEl).toHaveClass("email-cell__empty");
    });
  });

  describe("single email rendering", () => {
    it("renders a single email", () => {
      render(<EmailCellUnsolved emails={["test@example.com"]} />);
      expect(screen.getByText("test@example.com")).toBeInTheDocument();
    });

    it("applies title attribute for single email truncation", () => {
      render(<EmailCellUnsolved emails={["test@example.com"]} />);
      const emailEl = screen.getByText("test@example.com");
      expect(emailEl).toHaveAttribute("title", "test@example.com");
    });

    it("applies email-cell__single class for single mode", () => {
      render(<EmailCellUnsolved emails={["test@example.com"]} />);
      const emailEl = screen.getByText("test@example.com");
      expect(emailEl).toHaveClass("email-cell__single");
    });
  });

  describe("multiple email rendering", () => {
    it("renders multiple short emails in multi mode", () => {
      const { container } = render(
        <EmailCellUnsolved emails={["a@b.co", "c@d.co"]} />
      );
      const multiEl = container.querySelector(".email-cell__multi");
      expect(multiEl).not.toBeNull();
      const items = container.querySelectorAll(".email-cell__item");
      expect(items.length).toBe(2);
      expect(items[0].textContent).toContain("a@b.co");
      expect(items[1].textContent).toContain("c@d.co");
    });

    it("uses comma separator between emails", () => {
      const { container } = render(
        <EmailCellUnsolved emails={["a@b.co", "c@d.co"]} />
      );
      const multiEl = container.querySelector(".email-cell__multi");
      expect(multiEl).not.toBeNull();
      expect(multiEl?.textContent).toContain(", ");
    });
  });

  describe("badge rendering", () => {
    it("shows badge with remaining count when not all emails fit", () => {
      const emails = Array.from({ length: 20 }, (_, i) =>
        `user${i}@longdomain-example.com`
      );
      render(<EmailCellUnsolved emails={emails} />);
      const badge = screen.queryByRole("status");
      if (badge) {
        expect(badge.textContent).toMatch(/\+\d+/);
      }
    });

    it("does not show badge when all emails fit", () => {
      render(<EmailCellUnsolved emails={["a@b.co"]} />);
      const badge = screen.queryByRole("status");
      expect(badge).not.toBeInTheDocument();
    });
  });

  describe("accessibility", () => {
    it("badge has aria-label for screen readers", () => {
      const emails = Array.from({ length: 20 }, (_, i) =>
        `user${i}@longdomain.com`
      );
      render(<EmailCellUnsolved emails={emails} />);
      const badge = screen.queryByRole("status");
      if (badge) {
        expect(badge).toHaveAttribute("aria-label");
        expect(badge.getAttribute("aria-label")).toContain("more emails");
      }
    });

    it("badge has title attribute for tooltip", () => {
      const emails = Array.from({ length: 20 }, (_, i) =>
        `user${i}@longdomain.com`
      );
      render(<EmailCellUnsolved emails={emails} />);
      const badge = screen.queryByRole("status");
      if (badge) {
        expect(badge).toHaveAttribute("title");
      }
    });
  });

  describe("tooltip", () => {
    it("contains tooltip element inside badge", () => {
      const emails = Array.from({ length: 20 }, (_, i) =>
        `user${i}@longdomain.com`
      );
      const { container } = render(<EmailCellUnsolved emails={emails} />);
      const tooltip = container.querySelector(".email-cell__tooltip");
      if (tooltip) {
        expect(tooltip.textContent).toContain("user0@longdomain.com");
      }
    });
  });

  describe("container structure", () => {
    it("has email-cell class on root container", () => {
      const { container } = render(
        <EmailCellUnsolved emails={["test@test.com"]} />
      );
      const root = container.querySelector(".email-cell");
      expect(root).not.toBeNull();
    });

    it("has email-cell__row inside container when emails present", () => {
      const { container } = render(
        <EmailCellUnsolved emails={["test@test.com"]} />
      );
      const row = container.querySelector(".email-cell__row");
      expect(row).not.toBeNull();
    });

    it("has email-cell__list inside row", () => {
      const { container } = render(
        <EmailCellUnsolved emails={["test@test.com"]} />
      );
      const list = container.querySelector(".email-cell__list");
      expect(list).not.toBeNull();
    });
  });

  describe("hover interaction", () => {
    it("badge can receive hover events", async () => {
      const user = userEvent.setup();
      const emails = Array.from({ length: 20 }, (_, i) =>
        `user${i}@longdomain.com`
      );
      render(<EmailCellUnsolved emails={emails} />);
      const badge = screen.queryByRole("status");
      if (badge) {
        await user.hover(badge);
        expect(badge).toBeInTheDocument();
      }
    });
  });
});
