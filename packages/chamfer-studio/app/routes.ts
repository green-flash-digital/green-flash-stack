import { type RouteConfig, layout, index } from "@react-router/dev/routes";

export default [layout("routes/layout.tsx", [index("routes/index.tsx")])] satisfies RouteConfig;
