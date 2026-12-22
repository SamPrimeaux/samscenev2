/** Narrow, deterministic scene-object operations for the contextual AgentSam dock. */
export type ScenePatch = { x?: number; y?: number; z?: number; rotationYDeg?: number; scale?: number; visible?: boolean };
export function parseSceneCommand(prompt: string): ScenePatch | null {
  const text = prompt.trim().toLowerCase();
  if (/^(?:hide|make invisible)(?: (?:this|the) object)?[.!]?$/.test(text)) return { visible: false };
  if (/^(?:show|unhide|make visible)(?: (?:this|the) object)?[.!]?$/.test(text)) return { visible: true };
  const position = /^(?:set |move )?(?:position )?(x|y|z)\s*(?:to|=)\s*(-?\d+(?:\.\d+)?)(?:\s*m)?[.!]?$/.exec(text);
  if (position) {
    const value = Number(position[2]);
    if (Number.isFinite(value) && Math.abs(value) <= 10000) return { [position[1]]: value } as ScenePatch;
    return null;
  }
  const rotation = /^(?:set |rotate )?(?:rotation|rotation y|rotate|y rotation)\s*(?:to|=|by)?\s*(-?\d+(?:\.\d+)?)\s*(?:deg|degrees|°)?[.!]?$/.exec(text);
  if (rotation) {
    const value = Number(rotation[1]);
    return Number.isFinite(value) && Math.abs(value) <= 3600 ? { rotationYDeg: value } : null;
  }
  const scale = /^(?:set )?scale\s*(?:to|=)?\s*(\d+(?:\.\d+)?)[.!]?$/.exec(text);
  if (scale) {
    const value = Number(scale[1]);
    return value >= 0.25 && value <= 4 ? { scale: value } : null;
  }
  return null;
}
