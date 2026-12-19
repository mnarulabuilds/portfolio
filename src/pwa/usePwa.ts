import { useRegisterSW } from "virtual:pwa-register/react";

/** Re-check for a new service worker every hour while the tab stays open. */
const UPDATE_INTERVAL_MS = 60 * 60 * 1000;

export type PwaState = Readonly<{
  needRefresh: boolean;
  offlineReady: boolean;
  update: () => void;
  dismiss: () => void;
}>;

/**
 * Thin adapter over vite-plugin-pwa's registration hook. Isolated in its own
 * module so components can be unit-tested without the virtual module.
 */
export function usePwa(): PwaState {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      setInterval(() => {
        if (navigator.onLine) void registration.update();
      }, UPDATE_INTERVAL_MS);
    },
  });

  return {
    needRefresh,
    offlineReady,
    update: () => void updateServiceWorker(true),
    dismiss: () => {
      setNeedRefresh(false);
      setOfflineReady(false);
    },
  };
}
