/* Hide and show the floating panels of a Lean Game so the 3D scene can be seen in full.
   LGPanels.init("app-id") adds a "Hide panels" chip to the camera bar and a gold "Show panels" button in the corner.
   The H key (where a game has it) uses the same "nopanels" class, so the button stays in step. Works by touch too. */
(function () {
  var styled = false;
  function css() {
    if (styled) return; styled = true; var s = document.createElement("style");
    s.textContent = ".lg-showpanels{position:absolute;left:12px;top:12px;z-index:6;font:600 .82rem/1 'IBM Plex Sans',Arial,sans-serif;color:#06302c;background:linear-gradient(180deg,#e2c982,#b99440);border:0;padding:11px 16px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.45);min-height:40px}.lg-showpanels:hover{filter:brightness(1.08)}.lg-showpanels[hidden]{display:none}.lg-hidebtn{min-height:36px}";
    document.head.appendChild(s);
  }
  function init(id, o) {
    var app = document.getElementById(id); if (!app || app.getAttribute("data-lgp")) return;
    var bar = app.querySelector(".lf-topbar"); if (!bar) return; app.setAttribute("data-lgp", "1"); css();
    var hide = document.createElement("button"); hide.type = "button"; hide.className = "lf-chip lf-chip-s lg-hidebtn"; hide.setAttribute("aria-expanded", "true"); hide.textContent = "Hide panels"; bar.appendChild(hide);
    var show = document.createElement("button"); show.type = "button"; show.className = "lg-showpanels"; show.hidden = true; show.setAttribute("aria-expanded", "false"); show.textContent = "Show panels"; app.appendChild(show);
    function sync() { var on = app.classList.contains("nopanels"); hide.textContent = on ? "Show panels" : "Hide panels"; hide.setAttribute("aria-expanded", String(!on)); show.setAttribute("aria-expanded", String(!on)); show.hidden = !on; }
    function set(on) {
      var active = document.activeElement, panelFocus = on && active && app.contains(active) && active.closest(".lf-panel");
      app.classList.toggle("nopanels", on); sync();
      if (panelFocus || (!on && active === show)) hide.focus({preventScroll:true}); setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 30); }
    hide.addEventListener("click", function () { set(!app.classList.contains("nopanels")); }); show.addEventListener("click", function () { set(false); });
    if (o && o.key) document.addEventListener("keydown", function (e) { var t = e.target && e.target.tagName; if (e.repeat || e.isComposing || t === "INPUT" || t === "SELECT" || t === "TEXTAREA" || (e.target && e.target.isContentEditable) || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === "h" || e.key === "H") set(!app.classList.contains("nopanels")); });
    new MutationObserver(sync).observe(app, { attributes: true, attributeFilter: ["class"] }); sync();
  }
  window.LGPanels = { init: init };
})();
