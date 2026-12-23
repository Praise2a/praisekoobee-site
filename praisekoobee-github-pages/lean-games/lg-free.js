/* Frames a 3D scene in the space the floating side panels leave free.
   freeFrame(camera, stage, W, H) sets a view offset so the whole scene fits between the left and right panels; with no panels, or on a narrow screen, it clears the offset.
   watchPanels(stage, onChange) calls onChange when the panels are shown or hidden. */
export function freeFrame(camera, stage, W, H) {
  let L = 0, R = 0;
  if (W >= 900) {
    const sr = stage.getBoundingClientRect();
    document.querySelectorAll(".lf-panel").forEach((p) => {
      const cs = getComputedStyle(p); if (cs.display === "none" || cs.visibility === "hidden") return;
      const r = p.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return;
      if (r.left + r.width / 2 < sr.left + W / 2) L = Math.max(L, r.right - sr.left); else R = Math.max(R, sr.right - r.left);
    });
  }
  const free = W - L - R - 24;
  if ((L || R) && free > 320) {
    const fw = free * 1.25, fh = fw * H / W;
    camera.setViewOffset(fw, fh, -(L + 12 - (fw - free) / 2), -(H - fh) / 2, W, H);
  } else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
export function watchPanels(stage, onChange) {
  const mo = new MutationObserver(onChange), opt = { attributes: true, attributeFilter: ["class", "style", "hidden"] };
  document.querySelectorAll(".lf-panel").forEach((p) => mo.observe(p, opt));
  let a = stage.parentElement; for (let i = 0; i < 4 && a; i++, a = a.parentElement) mo.observe(a, { attributes: true, attributeFilter: ["class"] });
  return mo;
}
