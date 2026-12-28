export interface RailPosition {
  position_x: number;
  position_y: number;
  rotation: number;
}

/**
 * Generates an organic bridge-rail placement that avoids stacking directly
 * on top of existing locks while staying within safe horizontal margins.
 */
export function generateLockPosition(
  existing: Array<{ position_x: number; position_y: number }>
): RailPosition {
  const minX = 8;
  const maxX = 92;
  const minY = 24;
  const maxY = 78;

  let best: RailPosition | null = null;
  let bestMinDist = -1;

  for (let i = 0; i < 24; i++) {
    const x = minX + Math.random() * (maxX - minX);
    const y = minY + Math.random() * (maxY - minY);
    const rotation = Number(((Math.random() * 2 - 1) * 11).toFixed(2));

    let minDist = Infinity;
    for (const item of existing) {
      const dx = x - item.position_x;
      const dy = (y - item.position_y) * 0.55;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist) minDist = dist;
    }

    if (existing.length === 0 || minDist >= 11) {
      return {
        position_x: Number(x.toFixed(2)),
        position_y: Number(y.toFixed(2)),
        rotation,
      };
    }

    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      best = {
        position_x: Number(x.toFixed(2)),
        position_y: Number(y.toFixed(2)),
        rotation,
      };
    }
  }

  return (
    best ?? {
      position_x: 50,
      position_y: 50,
      rotation: 0,
    }
  );
}
