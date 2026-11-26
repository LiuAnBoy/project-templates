import { toast } from 'sonner';

/** The four notification methods every UI variant of the template exposes. */
export interface Notification {
  success(message: string): void;
  error(message: string): void;
  warning(message: string): void;
  info(message: string): void;
}

/** The notification object; `toast` is a plain function, so it never changes. */
const notification: Notification = {
  success: (message) => void toast.success(message),
  error: (message) => void toast.error(message),
  warning: (message) => void toast.warning(message),
  info: (message) => void toast.info(message),
};

/**
 * The app's notification API over sonner's `toast`. The toast host is mounted
 * by `UiProvider`; its placement, count and duration are set there from
 * `shared/styles/theme.ts`.
 *
 * @returns The four notification methods; the object is the same every call.
 */
export function useNotification(): Notification {
  return notification;
}
