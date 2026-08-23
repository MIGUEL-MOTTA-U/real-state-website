import { describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "../ErrorBoundary";

describe("ErrorBoundary", () => {
  it("getDerivedStateFromError actualiza el estado a hasError: true", () => {
    const error = new Error("Crash de prueba");
    const state = ErrorBoundary.getDerivedStateFromError(error);

    expect(state.hasError).toBe(true);
    expect(state.error).toBe(error);
  });

  it("componentDidCatch registra el error en consola", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const boundary = new ErrorBoundary({ children: null });
    const error = new Error("Crash de prueba");
    const errorInfo = { componentStack: "at ProblemComponent" };

    boundary.componentDidCatch(error, errorInfo as any);

    expect(spy).toHaveBeenCalledWith("[ErrorBoundary] Error no capturado:", error, errorInfo);
    spy.mockRestore();
  });

  it("render() retorna children cuando no hay error", () => {
    const boundary = new ErrorBoundary({ children: "Contenido OK" });
    boundary.state = { hasError: false, error: null };

    const rendered = boundary.render();
    expect(rendered).toBe("Contenido OK");
  });

  it("render() retorna la UI de recuperación o fallback cuando hay error", () => {
    const boundary = new ErrorBoundary({ children: "Contenido OK", fallback: "Fallback UI" });
    boundary.state = { hasError: true, error: new Error("Crash") };

    const rendered = boundary.render();
    expect(rendered).toBe("Fallback UI");
  });
});
