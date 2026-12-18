import "#ui/global-styles";
import { StrictMode } from "react";

import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";

import { DataProvider } from "#platform/data";

import { data } from "./data.ts";
import { router } from "./router.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DataProvider value={data}>
      <RouterProvider router={router} />
    </DataProvider>
  </StrictMode>
);
