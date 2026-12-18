import { Welcome } from "#features/welcome";

/** The composition root: the only place that knows which features make up the page. */
export function App() {
  return (
    <main
      style={{ maxWidth: 640, margin: "64px auto", padding: "0 16px", fontFamily: "system-ui" }}
    >
      <Welcome />
    </main>
  );
}
