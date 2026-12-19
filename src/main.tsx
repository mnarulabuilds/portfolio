import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import { usePwa } from "./pwa/usePwa";

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Root element #root was not found");

const Root = () => {
  const pwa = usePwa();
  return <App pwa={pwa} />;
};

createRoot(rootElement).render(
  <StrictMode>
    <ErrorBoundary>
      <Root />
    </ErrorBoundary>
  </StrictMode>
);
