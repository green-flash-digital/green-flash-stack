import { Logarhythm } from "logarhythm";

import { LOG_LEVEL } from "../utils/util.log-level.js";

export const LOG_SERVER_DEV = new Logarhythm({
  name: "documints:dev",
  pillColor: "#812c8d",
  logLevel: LOG_LEVEL
});
