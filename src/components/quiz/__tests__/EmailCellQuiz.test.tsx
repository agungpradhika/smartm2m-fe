import { describe, it, expect, beforeAll } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { EmailCellQuiz } from "../EmailCellQuiz";
import { stubCanvasMeasureText, stubResizeObserver } from "../../../test/mocks";

beforeAll(() => {
  stubCanvasMeasureText();
  stubResizeObserver(800);
});

describe("EmailCellQuiz component", () => {
  describe("renders main structure", () => {
    it("displays the quiz title", () => {
      render(<EmailCellQuiz />);
      expect(
        screen.getByText("Email Recipients Visual Quiz")
      ).toBeInTheDocument();
    });

    it("renders a table with headers", () => {
      render(<EmailCellQuiz />);
      expect(screen.getByText("ID")).toBeInTheDocument();
      expect(screen.getByText("Subject")).toBeInTheDocument();
      expect(screen.getByText("Recipients (Email)")).toBeInTheDocument();
    });

    it("renders the checklist section", () => {
      render(<EmailCellQuiz />);
      expect(screen.getByText("Checklist Challenge")).toBeInTheDocument();
    });
  });

  describe("test cases rendering", () => {
    it("renders all 10 case IDs", () => {
      render(<EmailCellQuiz />);
      for (let i = 1; i <= 10; i++) {
        expect(screen.getByText(`C${i}`)).toBeInTheDocument();
      }
    });

    it("renders case subjects", () => {
      render(<EmailCellQuiz />);
      expect(screen.getByText("Single long email")).toBeInTheDocument();
      expect(screen.getByText("Two short emails")).toBeInTheDocument();
      expect(screen.getByText("Many emails mixed")).toBeInTheDocument();
      expect(
        screen.getByText("One super long + one short")
      ).toBeInTheDocument();
      expect(screen.getByText("Edge: empty")).toBeInTheDocument();
      expect(screen.getByText("Three medium emails")).toBeInTheDocument();
      expect(screen.getByText("Edge: one empty string")).toBeInTheDocument();
      expect(screen.getByText("Edge: duplicate emails")).toBeInTheDocument();
      expect(
        screen.getByText("Edge: special characters")
      ).toBeInTheDocument();
      expect(screen.getByText("Edge: max length test")).toBeInTheDocument();
    });

    it("renders empty state dash for case C5 (empty recipients)", () => {
      render(<EmailCellQuiz />);
      const dashes = screen.getAllByText("-");
      expect(dashes.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe("slider control", () => {
    it("renders the width slider", () => {
      render(<EmailCellQuiz />);
      const slider = screen.getByRole("slider");
      expect(slider).toBeInTheDocument();
    });

    it("slider has correct min/max attributes", () => {
      render(<EmailCellQuiz />);
      const slider = screen.getByRole("slider");
      expect(slider).toHaveAttribute("min", "10");
      expect(slider).toHaveAttribute("max", "80");
    });

    it("slider starts at 40%", () => {
      render(<EmailCellQuiz />);
      const slider = screen.getByRole("slider");
      expect(slider).toHaveValue("40");
    });

    it("updates width label when slider changes", () => {
      render(<EmailCellQuiz />);
      const slider = screen.getByRole("slider");
      fireEvent.change(slider, { target: { value: "60" } });
      const label = screen.getByText(/Recipients column width/);
      expect(label.textContent).toContain("60");
      expect(label.textContent).toContain("%");
    });
  });

  describe("table structure", () => {
    it("renders a table element", () => {
      const { container } = render(<EmailCellQuiz />);
      const table = container.querySelector("table");
      expect(table).not.toBeNull();
    });

    it("table has correct number of rows (header + 10 cases)", () => {
      const { container } = render(<EmailCellQuiz />);
      const rows = container.querySelectorAll("tr");
      expect(rows).toHaveLength(11);
    });

    it("each data row has 3 cells", () => {
      const { container } = render(<EmailCellQuiz />);
      const dataRows = container.querySelectorAll("tbody tr");
      dataRows.forEach((row) => {
        const cells = row.querySelectorAll("td");
        expect(cells).toHaveLength(3);
      });
    });
  });

  describe("hint text", () => {
    it("renders the goal hint text", () => {
      const { container } = render(<EmailCellQuiz />);
      const hint = container.querySelector(".hint");
      expect(hint).not.toBeNull();
      expect(hint?.textContent).toContain("Goal");
    });

    it("renders the tip text", () => {
      const { container } = render(<EmailCellQuiz />);
      const tip = container.querySelector(".quiz-tip");
      expect(tip).not.toBeNull();
      expect(tip?.textContent).toContain("count characters");
    });
  });

  describe("width display", () => {
    it("displays the slider instruction note", () => {
      render(<EmailCellQuiz />);
      expect(
        screen.getByText(
          "Move the slider to simulate narrow vs wide cell space."
        )
      ).toBeInTheDocument();
    });
  });
});
