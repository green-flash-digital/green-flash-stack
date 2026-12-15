import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/layout.tsx", [
    index("routes/index.tsx"),
    route("config", "routes/config/layout.tsx", [
      index("routes/config/index.tsx"),
      route(":section/:tab?", "routes/config/section.tsx")
    ])
  ])
] satisfies RouteConfig;
