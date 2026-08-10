export type ObjectiveState = "inactive" | "idle" | "active";
export type MissionPhase = "assault" | "defence";

export interface ObjectiveSlot {
  n: number;
  state: ObjectiveState;
}

const ORDER: ObjectiveState[] = ["inactive", "idle", "active"];

export function nextObjectiveState(current: ObjectiveState, phase: MissionPhase, dir: number): ObjectiveState {
  if (phase === "assault") {
    return dir > 0 ? "active" : "inactive";
  }

  const i = ORDER.indexOf(current);
  const safe = i < 0 ? 0 : i;
  const nextIndex = Math.max(0, Math.min(2, safe + dir));
  return ORDER[nextIndex];
}

export function applyObjectiveStep(
  objectives: ObjectiveSlot[],
  objectiveNumber: number,
  phase: MissionPhase,
  dir: number
): ObjectiveSlot[] {
  return objectives.map(o => {
    if (o.n !== objectiveNumber) {
      return o;
    }
    return { ...o, state: nextObjectiveState(o.state, phase, dir) };
  });
}

export function activateInactiveObjectives(objectives: ObjectiveSlot[]): ObjectiveSlot[] {
  return objectives.map(o => ({ ...o, state: o.state === "inactive" ? "active" : o.state }));
}
