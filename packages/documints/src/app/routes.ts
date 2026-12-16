import { header } from "virtual:data";
import { routeDocs, routeGraph, routeIndex } from "virtual:routes";

import { createDocumintRoutes } from "./App.js";

export const routes = createDocumintRoutes({
  header,
  routeGraph,
  routeDocs,
  routeIndex
});
