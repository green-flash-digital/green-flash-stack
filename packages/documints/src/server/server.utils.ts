import { Logarhythm } from "logarhythm";

import { LOG_LEVEL } from "../utils/util.log-level.js";

export const LOG_SERVER = new Logarhythm({
  name: "documints:server",
  pillColor: "#812c8d",
  logLevel: LOG_LEVEL
});
