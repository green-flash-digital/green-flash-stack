/**
 * The backend's contract, generated from its OpenAPI spec with
 * `yarn generate:api`. Only domain units import this: features never see
 * the wire format.
 */
import type { components } from "./openapi.gen.ts";

export type { paths } from "./openapi.gen.ts";
export type Wire = components["schemas"];
