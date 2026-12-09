import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "../ui";

/** A finished step, in Sen's style: rounded like Sen, the check draws itself, one soft ripple. */
export function SenTick({ size = 20 }: { size?: number }) {
  return (
    <span className="iv-tick" style={{ width: size, height: size }} aria-hidden="true">
      <Icon icon={Tick02Icon} size={Math.round(size * 0.58)} strokeWidth={3} draw />
    </span>
  );
}
