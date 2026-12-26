export type StageEventName = "eclipse" | "sun" | "wireframe" | "meteor" | "declassify";

const EVENT_TYPE = "portfolio:stage";

export function dispatchStageEvent(name: StageEventName) {
  window.dispatchEvent(new CustomEvent<StageEventName>(EVENT_TYPE, { detail: name }));
}

export function onStageEvent(handler: (name: StageEventName) => void): () => void {
  const listener = (e: Event) => {
    const detail = (e as CustomEvent<StageEventName>).detail;
    if (detail) handler(detail);
  };
  window.addEventListener(EVENT_TYPE, listener);
  return () => window.removeEventListener(EVENT_TYPE, listener);
}
