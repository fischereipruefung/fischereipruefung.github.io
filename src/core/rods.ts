import {
  ORDER_POINTS,
  PARTS,
  PASS_POINTS,
  STEPS,
  type PartId,
  type RodTask,
} from "@/data/rods";

export interface RodResult {
  points: number;
  passed: boolean;
  parts: Record<PartId, boolean>;
  orderRight: boolean;
}

/** Volle Punkte je richtigem Teil, sonst keine. */
export function gradeRod(
  task: RodTask,
  chosen: Partial<Record<PartId, string>>,
  order: readonly string[],
): RodResult {
  const parts = {} as Record<PartId, boolean>;
  let points = 0;
  for (const p of PARTS) {
    const answer = chosen[p.id];
    parts[p.id] = answer !== undefined && task.accept[p.id].includes(answer);
    if (parts[p.id]) points += p.points;
  }
  const orderRight =
    order.length === STEPS.length && order.every((s, i) => s === STEPS[i]);
  if (orderRight) points += ORDER_POINTS;
  return { points, passed: points >= PASS_POINTS, parts, orderRight };
}
