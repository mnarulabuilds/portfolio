type Level = "log" | "warn" | "error";
type Sink = (level: Level, message: unknown, ...params: Array<unknown>) => void;

/**
 * Upstream notices we cannot act on. react-three-fiber 9 still constructs
 * `THREE.Clock` internally (deprecated in three r183); remove this entry once
 * fiber v10 (which uses `THREE.Timer`) is adopted.
 */
export const SUPPRESSED_THREE_MESSAGES: ReadonlyArray<string> = [
  "THREE.Clock: This module has been deprecated",
];

// eslint-disable-next-line no-console -- forwards three.js's own log/warn/error calls unchanged.
const defaultSink: Sink = (level, message, ...params) => console[level](message, ...params);

/** Console function for `three.setConsoleFunction` that forwards everything except known upstream notices. */
export function createThreeConsole(sink: Sink = defaultSink): Sink {
  return (level, message, ...params) => {
    const text = typeof message === "string" ? message : "";
    if (level === "warn" && SUPPRESSED_THREE_MESSAGES.some((known) => text.startsWith(known))) {
      return;
    }
    sink(level, message, ...params);
  };
}
