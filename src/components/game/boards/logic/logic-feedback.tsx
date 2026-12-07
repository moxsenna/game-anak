export interface LogicGameActions {
  onMove: () => void;
  onMistake: () => void;
  onSolve: () => void;
}

export function LogicFeedback({ message, wrong = false }: { message: string; wrong?: boolean }) {
  return (
    <p role="status" aria-atomic="true" className={`min-h-5 text-center text-sm font-extrabold ${wrong ? "text-red-800" : "text-emerald-900"}`}>
      {message}
    </p>
  );
}
