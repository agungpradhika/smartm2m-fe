import { describe, it, expect, beforeAll } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "../App";
import { stubCanvasMeasureText, stubResizeObserver } from "../test/mocks";

beforeAll(() => {
  stubCanvasMeasureText();
  stubResizeObserver(800);
});

describe("App component", () => {
  it("renders without crashing", () => {
    const { container } = render(<App />);
    expect(container).toBeTruthy();
  });

  it("renders the EmailCellQuiz component", () => {
    render(<App />);
    expect(
      screen.getByText("Email Recipients Visual Quiz")
    ).toBeInTheDocument();
  });

  it("wraps content in a div", () => {
    const { container } = render(<App />);
    const quizWrap = container.querySelector(".quiz-wrap");
    expect(quizWrap).not.toBeNull();
  });
});
