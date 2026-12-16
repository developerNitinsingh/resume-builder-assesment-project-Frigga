import React from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  return (
    <main className="welcome">
      <p className="eyebrow">YOUR NEXT OPPORTUNITY STARTS HERE</p>
      <h1>Build a resume that gets noticed.</h1>
      <p className="description">
        Create a polished resume and make it ready for applicant tracking
        systems.
      </p>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
