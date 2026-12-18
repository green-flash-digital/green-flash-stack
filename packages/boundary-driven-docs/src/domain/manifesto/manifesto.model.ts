/** The color family a diagram part is drawn in. */
export type Tone = "routes" | "features" | "domain" | "platform" | "ui" | "shared" | "external";

export type Box = { x: number; y: number; w: number; h: number };

/**
 * - `layer` - one of the six folders
 * - `rail` - a layer drawn alongside the others because every one of them uses it
 * - `chip` - a part inside a layer
 * - `external` - something outside the app
 */
export type DiagramPartKind = "layer" | "rail" | "chip" | "external";

export type DiagramPart = {
  id: string;
  kind: DiagramPartKind;
  tone: Tone;
  label: string;
  detail?: string;
  box: Box;
  /** The section clicking this part scrolls to. */
  sectionId: string;
  /** Does network I/O. Drawn with the network color, whether or not it's active. */
  online?: boolean;
  /** Drawn dashed: the part is optional, or depends on something you don't control. */
  dashed?: boolean;
};

/**
 * - `flow` - an import, top to bottom
 * - `data` - raw responses handed from the transport to a translation
 * - `network` - a request leaving the app
 */
export type DiagramEdgeKind = "flow" | "data" | "network";

/** `points` is a polyline; `network` edges are drawn as one smooth curve through them. */
export type DiagramEdge = {
  from: string;
  to: string;
  kind: DiagramEdgeKind;
  points: [number, number][];
};

/** The area outside the app, and the line that separates it. */
export type DiagramBoundary = {
  x: number;
  insideLabel: string;
  outsideLabel: string;
  zone: Box & { label: string };
};

export type Diagram = {
  width: number;
  height: number;
  parts: DiagramPart[];
  edges: DiagramEdge[];
  boundary: DiagramBoundary;
};

export type Section = {
  /** The heading's anchor, the same one GitHub generates. */
  id: string;
  /** The heading as written, inline markdown included. */
  title: string;
  markdown: string;
  /** Diagram parts this section is about, highlighted while it's being read. */
  partIds: string[];
};

export type Manifesto = {
  title: string;
  /** Everything before the first section. */
  intro: string;
  sections: Section[];
  diagram: Diagram;
};
