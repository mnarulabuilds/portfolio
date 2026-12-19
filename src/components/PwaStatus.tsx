import { useEffect } from "react";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import type { PwaState } from "../pwa/usePwa";
import Icon from "./Icon";

const OFFLINE_READY_DISMISS_MS = 6000;

type PwaStatusProps = Readonly<{ pwa: PwaState }>;

/** Toasts for offline mode, "ready to work offline" and "update available". */
const PwaStatus = ({ pwa }: PwaStatusProps) => {
  const online = useOnlineStatus();
  const { offlineReady, needRefresh, dismiss, update } = pwa;

  useEffect(() => {
    if (!offlineReady || needRefresh) return undefined;
    const timer = window.setTimeout(dismiss, OFFLINE_READY_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [dismiss, needRefresh, offlineReady]);

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {!online ? (
        <div className="toast">
          <Icon name="offline" size={18} />
          <span>You’re offline. Cached content is still available.</span>
        </div>
      ) : null}
      {needRefresh ? (
        <div className="toast">
          <Icon name="refresh" size={18} />
          <span>A new version of this site is available.</span>
          <button type="button" className="btn btn-primary btn-sm" onClick={update}>
            Reload
          </button>
          <button type="button" className="toast-dismiss" onClick={dismiss} aria-label="Dismiss">
            <Icon name="close" size={16} />
          </button>
        </div>
      ) : offlineReady ? (
        <div className="toast">
          <span>Ready to work offline.</span>
          <button type="button" className="toast-dismiss" onClick={dismiss} aria-label="Dismiss">
            <Icon name="close" size={16} />
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default PwaStatus;
