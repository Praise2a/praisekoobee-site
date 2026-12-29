/* Frames a 3D scene in the space the floating side panels leave free.
   Cache panel geometry and the camera projection: the Takt game also calls
   this function from its render loop, so repeated layout reads and matrix
   updates previously competed with animation on every frame. */
const geometry = new WeakMap(), projections = new WeakMap();
const cacheMs = 250;
const now = () => typeof performance !== "undefined" ? performance.now() : Date.now();

function panelSpace(stage, W, H) {
  const t = now(), saved = geometry.get(stage);
  if (saved && saved.W === W && saved.H === H && t - saved.t < cacheMs) return saved;
  let L = 0, R = 0;
  if (W >= 900) {
    const sr = stage.getBoundingClientRect();
    document.querySelectorAll(".lf-panel").forEach((p) => {
      const cs = getComputedStyle(p);
      if (cs.display === "none" || cs.visibility === "hidden") return;
      const r = p.getBoundingClientRect();
      if (r.width < 10 || r.height < 10 || r.bottom <= sr.top || r.top >= sr.bottom || r.right <= sr.left || r.left >= sr.right) return;
      if (r.left + r.width / 2 < sr.left + W / 2) L = Math.max(L, Math.min(W, r.right - sr.left));
      else R = Math.max(R, Math.min(W, sr.right - r.left));
    });
  }
  const result = { W, H, t, L, R };
  geometry.set(stage, result);
  return result;
}

export function freeFrame(camera, stage, W, H, scale) {
  if (!(W > 0 && H > 0)) return;
  const { L, R } = panelSpace(stage, W, H), free = W - L - R - 24;
  let args = null;
  if ((L || R) && free > 320) {
    const fw = free * (scale || 1.25), fh = fw * H / W;
    args = [fw, fh, -(L + 12 - (fw - free) / 2), -(H - fh) / 2, W, H];
  }
  const signature = [W,H,L,R,camera.fov,camera.zoom,camera.aspect,camera.near,camera.far].join("|");
  const v = camera.view;
  const viewMatches = args ? v && v.enabled && [v.fullWidth,v.fullHeight,v.offsetX,v.offsetY,v.width,v.height].every((n,i)=>Math.abs(n-args[i])<1e-6) : !(v && v.enabled);
  if (projections.get(camera) === signature && viewMatches) return;
  if (args) camera.setViewOffset(...args);
  else if (v && v.enabled) camera.clearViewOffset();
  camera.updateProjectionMatrix();
  projections.set(camera,[W,H,L,R,camera.fov,camera.zoom,camera.aspect,camera.near,camera.far].join("|"));
}

/* Coalesce multiple visibility/style changes into a single frame and reset
   cached geometry immediately. Also respond to panel/stage resizing (e.g.
   touch layouts and orientation changes) without retaining per-frame work. */
export function watchPanels(stage, onChange) {
  let scheduled = false, closed = false;
  const refresh = () => {
    geometry.delete(stage);
    if (scheduled || closed) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      if (!closed) onChange();
    });
  };
  const mo = new MutationObserver(refresh), opt = { attributes: true, attributeFilter: ["class", "style", "hidden"] };
  const panels = Array.from(document.querySelectorAll(".lf-panel"));
  panels.forEach((p) => mo.observe(p, opt));
  let a = stage.parentElement;
  for (let i = 0; i < 4 && a; i++, a = a.parentElement) mo.observe(a, { attributes: true, attributeFilter: ["class"] });
  let ro;
  if (typeof ResizeObserver !== "undefined") {
    const sizes = new WeakMap();
    ro = new ResizeObserver(entries => {
      let changed = false;
      for(const e of entries) {
        const size = e.contentRect.width + "|" + e.contentRect.height, prior = sizes.get(e.target);
        if (prior !== undefined && size !== prior) changed = true;
        sizes.set(e.target, size);
      }
      if(changed) refresh();
    });
    ro.observe(stage); panels.forEach(p=>ro.observe(p));
  }
  const disconnect = mo.disconnect.bind(mo);
  mo.disconnect = () => { closed = true; geometry.delete(stage); disconnect(); if (ro) ro.disconnect(); };
  return mo;
}
