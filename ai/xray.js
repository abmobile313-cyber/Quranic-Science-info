/* Makharij Lab — X-RAY.
   A real radiograph of the head (the photo-real section of the head turned into a medical X-ray: bone and teeth glow white, soft tissue is grey-blue, air is black),
   and it MOVES: the tongue, soft palate, lips and the lower jaw move with every letter and harakat, exactly like the 3D head (same engine, X-ray picture).
   On top: film grain, scan bar, measuring ruler, the glowing contact point and the letter. Same interface as the other labs (to / flow / speak / rest / labels / destroy). */
(function () {
  "use strict";
  const ok = () => { try { return !!(window.MLab3 && MLab3.ok()); } catch (e) { return false; } };
  function Lab(svgEl, lang) {
    const par = svgEl.parentNode, base = MLab3.Lab(svgEl, lang, { xray: true }), wrap = par.querySelector(".ml3");
    let deco = null;
    if (wrap) {
      wrap.classList.add("mlx");
      deco = document.createElement("div"); deco.className = "mlxr";
      const ticks = []; for (let i = 0; i <= 20; i++) ticks.push(`<i style="top:${i * 5}%"${i % 5 ? "" : ' class="big"'}></i>`);
      deco.innerHTML = `<div class="mlxg"></div><div class="mlxs"></div><div class="mlxv"></div><div class="mlxk l">${ticks.join("")}</div><div class="mlxh"><b>X-RAY</b><span>LATERAL · 80 kV</span></div><div class="mlxc tl"></div><div class="mlxc tr"></div><div class="mlxc bl"></div><div class="mlxc br"></div>`;
      wrap.appendChild(deco);
    }
    const O = Object.assign({}, base);
    O.destroy = () => { try { deco && deco.remove(); } catch (e) {} return base.destroy && base.destroy(); };
    return O;
  }
  window.MLabXray = { Lab, ok };
})();
