import type { Diagram, DiagramPart } from "./manifesto.model.ts";

const S = {
  routes: "routes---assembling-the-app",
  features: "features---product-units",
  domain: "domain---the-apps-model-of-the-backend",
  platform: "platform---business-blind-plumbing",
  ui: "ui---the-design-system",
  shared: "shared---generic-helpers"
} as const;

/** Layers run down from x=52, `shared/` is the rail to their left. */
const L = { x: 52, w: 320 };

const parts: DiagramPart[] = [
  {
    id: "shared",
    kind: "rail",
    tone: "shared",
    label: "shared/",
    detail: "pure helpers, imported by every layer",
    box: { x: 0, y: 28, w: 36, h: 476 },
    sectionId: S.shared
  },
  {
    id: "routes",
    kind: "layer",
    tone: "routes",
    label: "routes/",
    detail: "URLs, loaders, the composition root",
    box: { ...L, y: 28, h: 56 },
    sectionId: S.routes
  },
  {
    id: "features",
    kind: "layer",
    tone: "features",
    label: "features/",
    detail: "product units that render each other",
    box: { ...L, y: 104, h: 56 },
    sectionId: S.features
  },
  {
    id: "domain",
    kind: "layer",
    tone: "domain",
    label: "domain/",
    detail: "the app's model, and every translation into it",
    box: { ...L, y: 180, h: 132 },
    sectionId: S.domain
  },
  {
    id: "models",
    kind: "chip",
    tone: "domain",
    label: "models",
    detail: "Issue, Person",
    box: { x: 64, y: 236, w: 92, h: 60 },
    sectionId: S.domain
  },
  {
    id: "your-api",
    kind: "chip",
    tone: "domain",
    label: "your API",
    detail: "types → model",
    box: { x: 164, y: 236, w: 98, h: 60 },
    sectionId: S.domain
  },
  {
    id: "third-party",
    kind: "chip",
    tone: "domain",
    label: "third-party",
    detail: "validate → model",
    box: { x: 270, y: 236, w: 94, h: 60 },
    sectionId: S.domain,
    dashed: true
  },
  {
    id: "platform",
    kind: "layer",
    tone: "platform",
    label: "platform/",
    box: { ...L, y: 332, h: 96 },
    sectionId: S.platform
  },
  {
    id: "navigation",
    kind: "chip",
    tone: "platform",
    label: "navigation",
    box: { x: 64, y: 372, w: 88, h: 42 },
    sectionId: S.platform
  },
  {
    id: "transport",
    kind: "chip",
    tone: "platform",
    label: "transport",
    box: { x: 160, y: 372, w: 104, h: 42 },
    sectionId: S.platform,
    online: true
  },
  {
    id: "vendor-sdks",
    kind: "chip",
    tone: "platform",
    label: "vendor SDKs",
    box: { x: 272, y: 372, w: 92, h: 42 },
    sectionId: S.platform,
    online: true
  },
  {
    id: "ui",
    kind: "layer",
    tone: "ui",
    label: "ui/",
    detail: "design-system components",
    box: { ...L, y: 448, h: 56 },
    sectionId: S.ui
  },
  {
    id: "backend",
    kind: "external",
    tone: "external",
    label: "Your backend",
    detail: "HTTP + JSON, you own it",
    box: { x: 416, y: 222, w: 172, h: 56 },
    sectionId: S.platform
  },
  {
    id: "third-party-apis",
    kind: "external",
    tone: "external",
    label: "Third-party APIs",
    detail: "maps, payments, search",
    box: { x: 416, y: 300, w: 172, h: 56 },
    sectionId: S.domain
  },
  {
    id: "vendors",
    kind: "external",
    tone: "external",
    label: "Vendor services",
    detail: "analytics, flags, errors",
    box: { x: 416, y: 378, w: 172, h: 56 },
    sectionId: S.platform
  }
];

/** The front-end diagram, laid out by hand on a 600 × 520 canvas. */
export const FRONTEND_DIAGRAM: Diagram = {
  width: 600,
  height: 520,
  parts,
  edges: [
    {
      from: "routes",
      to: "features",
      kind: "flow",
      points: [
        [340, 84],
        [340, 102]
      ]
    },
    {
      from: "features",
      to: "domain",
      kind: "flow",
      points: [
        [340, 160],
        [340, 178]
      ]
    },
    {
      from: "domain",
      to: "platform",
      kind: "flow",
      points: [
        [340, 312],
        [340, 330]
      ]
    },
    {
      from: "platform",
      to: "ui",
      kind: "flow",
      points: [
        [340, 428],
        [340, 446]
      ]
    },
    {
      from: "transport",
      to: "your-api",
      kind: "data",
      points: [
        [212, 372],
        [212, 298]
      ]
    },
    {
      from: "transport",
      to: "third-party",
      kind: "data",
      points: [
        [248, 372],
        [248, 354],
        [317, 354],
        [317, 298]
      ]
    },
    {
      from: "transport",
      to: "backend",
      kind: "network",
      points: [
        [372, 384],
        [414, 250]
      ]
    },
    {
      from: "transport",
      to: "third-party-apis",
      kind: "network",
      points: [
        [372, 393],
        [414, 328]
      ]
    },
    {
      from: "vendor-sdks",
      to: "vendors",
      kind: "network",
      points: [
        [372, 402],
        [414, 406]
      ]
    }
  ],
  boundary: {
    x: 390,
    insideLabel: "in the app",
    outsideLabel: "over the network",
    zone: { x: 404, y: 180, w: 196, h: 272, label: "The internet" }
  }
};

const LAYERS = ["routes", "features", "domain", "platform", "ui", "shared"];
const ONLINE = ["transport", "vendor-sdks", "backend", "third-party-apis", "vendors"];

/** Section id → the parts it highlights. Sections not listed highlight nothing. */
export const FRONTEND_HIGHLIGHTS: Record<string, string[]> = {
  "the-short-version": LAYERS,
  layout: LAYERS,
  units: ["features", "domain", "platform", "ui", "shared"],
  [S.routes]: ["routes", "navigation"],
  [S.features]: ["features"],
  [S.domain]: ["domain", "models", "your-api", "third-party", "transport", "third-party-apis"],
  [S.platform]: ["platform", "navigation", ...ONLINE],
  [S.ui]: ["ui"],
  [S.shared]: ["shared"],
  "a-read-end-to-end": [
    "routes",
    "features",
    "domain",
    "your-api",
    "models",
    "platform",
    "transport",
    "backend"
  ],
  enforcement: LAYERS,
  variants: ["routes", "domain", "your-api"]
};
