import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./i18n/config";

const pendingRedirect = sessionStorage.getItem("nomadly_spa_redirect");
if (pendingRedirect) {
  sessionStorage.removeItem("nomadly_spa_redirect");
  window.history.replaceState(null, "", pendingRedirect);
}

createRoot(document.getElementById("root")!).render(<App />);
