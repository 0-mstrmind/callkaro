import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { loadRuntimeEnv } from "./lib/env";
import "./index.css";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

async function bootstrap() {
  await loadRuntimeEnv();
  const { App } = await import("./App");

  createRoot(rootElement!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

void bootstrap();
