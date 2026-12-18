/** The app's own shape for a greeting. Features only ever see this. */
export type Greeting = {
  message: string;
  author: string;
  /** Already formatted for display. */
  sentAt: string;
};
