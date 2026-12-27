/* Daylight sky, fog and outer ground for the game halls (shared by One-piece flow, SMED, Jidoka). */
export function applySky(THREE, scene) {
  const c = document.createElement("canvas"); c.width = 8; c.height = 256; const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#2f4a66"); gr.addColorStop(0.55, "#7f9bb3"); gr.addColorStop(0.78, "#b9c4cc"); gr.addColorStop(1, "#8a97a3"); g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; scene.fog = new THREE.Fog(0x8a97a3, 130, 320);
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ color: 0x4d5258, roughness: 1 })); gm.rotation.x = -Math.PI / 2; gm.position.y = -0.03; gm.receiveShadow = true; scene.add(gm);
}
