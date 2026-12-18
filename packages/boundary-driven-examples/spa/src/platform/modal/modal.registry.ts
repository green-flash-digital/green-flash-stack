import { ModalRegistry } from "@stratum-ui/react/modal";

/**
 * Every modal in the app. Each feature creates its own controller next to
 * its content and registers it here, so there's no central list to edit.
 * The routes layer renders `<modalRegistry.Render />` once.
 */
export const modalRegistry = new ModalRegistry();
