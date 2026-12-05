import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { installMockApi } from "./demo/mock-api";

// The hosted demo has no server: answer API calls with sample data in the browser.
if (import.meta.env.VITE_DEMO_MODE === "1") installMockApi();

createRoot(document.getElementById("root")!).render(<App />);
