import { useExperience } from "../context/experience";
import { describeReason } from "../lib/network";
import Icon from "./Icon";

/** Lets visitors opt in to / out of the decorative 3D scenes. */
const ThreeDToggle = ({ className = "" }: { className?: string }) => {
  const { threeDEnabled, decision, setPreference } = useExperience();
  const unavailable = decision.reason === "no-webgl";
  const hint = unavailable
    ? describeReason("no-webgl")
    : threeDEnabled
      ? "Turn off 3D scenes to save data and battery"
      : decision.enabled
        ? "Turn on 3D scenes"
        : `${describeReason(decision.reason)} Turn them on anyway`;

  return (
    <button
      type="button"
      className={`icon-button three-d-toggle ${threeDEnabled ? "is-on" : ""} ${className}`.trim()}
      aria-pressed={threeDEnabled}
      disabled={unavailable}
      title={hint}
      onClick={() => setPreference(threeDEnabled ? "off" : "on")}
    >
      <Icon name="cube" size={20} />
      <span className="three-d-label">3D</span>
      <span className="sr-only">{hint}</span>
    </button>
  );
};

export default ThreeDToggle;
