import "./App.css";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { EmailCellQuiz } from "./components/quiz/EmailCellQuiz";

function App() {
  return (
    <ErrorBoundary>
      <div style={{ padding: 16 }}>
        <EmailCellQuiz />
      </div>
    </ErrorBoundary>
  );
}

export default App;
