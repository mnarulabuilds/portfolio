import { stats } from "../content/profile";
import type { Stat } from "../content/types";
import { useCountUp } from "../hooks/useCountUp";
import { useInView } from "../hooks/useInView";
import { usePrefersReducedMotion } from "../hooks/useMediaQuery";

const StatItem = ({ stat, start, animate }: { stat: Stat; start: boolean; animate: boolean }) => {
  const value = useCountUp(stat.value, start, animate);
  return (
    <li className="stat">
      {/* Screen readers get the final value; the animated digits are visual only. */}
      <span className="stat-value" aria-hidden="true">
        {value}
        {stat.suffix}
      </span>
      <span className="sr-only">
        {stat.value}
        {stat.suffix}
      </span>
      <span className="stat-label">{stat.label}</span>
    </li>
  );
};

const Stats = () => {
  const reducedMotion = usePrefersReducedMotion();
  // Start as soon as any part is visible, so the numbers never sit at 0 on screen.
  const [ref, inView] = useInView<HTMLUListElement>({ once: true });

  return (
    <ul ref={ref} className="stats container" aria-label="At a glance">
      {stats.map((stat) => (
        <StatItem key={stat.label} stat={stat} start={inView} animate={!reducedMotion} />
      ))}
    </ul>
  );
};

export default Stats;
