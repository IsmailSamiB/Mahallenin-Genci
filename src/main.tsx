import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

// Demo sahnesindeki telefon çerçevelerinde kaydırma çubuğunu gizle
if (window.self !== window.top) document.documentElement.classList.add("embedded");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Uygulama ilk kez çizildikten sonra yükleme ekranını kapat
requestAnimationFrame(() => (window as unknown as { __hideSplash?: () => void }).__hideSplash?.());
