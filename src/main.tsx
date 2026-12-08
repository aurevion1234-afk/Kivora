import React from "react";
import "./app/globals.css";
import { createRoot } from "react-dom/client";
import Home from "./app/page";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Home />
  </React.StrictMode>
);
