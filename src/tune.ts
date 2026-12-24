// Night Shift ships as one finished file, so this saves work from the outside. Before every frame it used to work out where all 1,300 objects are,
// though most are hidden zombies and spare parts, and the camp hardly moves. Every matrix that is used comes out the same.
type Obj = { visible: boolean; children: Obj[]; parent: Obj | null; matrixAutoUpdate: boolean; matrixWorldAutoUpdate: boolean; matrixWorldNeedsUpdate: boolean; position: any; quaternion: any; scale: any; matrix: any; matrixWorld: any; updateMatrix(): void; updateMatrixWorld(force?: boolean): void };
export function tune(engine: any) {
  const scene: Obj = engine.camp.scene, camp: Obj = engine.camp.environment, last = new Map<Obj, Float64Array>(), away = new Set<Obj>();
  /** Has it moved since the last frame? Only asked about the camp: figures are posed several times a frame. */
  const moved = (o: Obj) => { const p = o.position, q = o.quaternion, s = o.scale, m = last.get(o); if (m && m[0] === p.x && m[1] === p.y && m[2] === p.z && m[3] === q.x && m[4] === q.y && m[5] === q.z && m[6] === q.w && m[7] === s.x && m[8] === s.y && m[9] === s.z) return false; last.set(o, Float64Array.of(p.x, p.y, p.z, q.x, q.y, q.z, q.w, s.x, s.y, s.z)); return true; };
  const walk = (o: Obj, force: boolean, still: boolean) => {
    if (!o.visible) { away.add(o); return; } if (away.size && away.delete(o)) force = true;
    if (still) { if (force || o.matrixWorldNeedsUpdate || moved(o)) { if (o.matrixAutoUpdate) o.updateMatrix(); o.matrixWorld.multiplyMatrices(o.parent!.matrixWorld, o.matrix); o.matrixWorldNeedsUpdate = false; force = true; } }
    else { if (o.matrixAutoUpdate) o.updateMatrix(); if (o.matrixWorldNeedsUpdate || force) { if (o.matrixWorldAutoUpdate) o.matrixWorld.multiplyMatrices(o.parent!.matrixWorld, o.matrix); o.matrixWorldNeedsUpdate = false; force = true; } }
    for (const c of o.children) walk(c, force, still);
  };
  const full = scene.updateMatrixWorld; let first = true;
  scene.updateMatrixWorld = function (force?: boolean) { if (first || force) { first = false; full.call(scene, true); return; } for (const c of scene.children) (c as any).isLight || (c as any).isSkinnedMesh ? c.updateMatrixWorld(true) : walk(c, false, c === camp); };
  return () => { scene.updateMatrixWorld = full; }; // for comparing the two
}
