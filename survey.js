const site = window.parusSite;
const map = document.querySelector("#map");
const g = map.getContext("2d");
const links = [...document.querySelectorAll(".places a")];
const pins = links.map((a) => [Number(a.dataset.x), Number(a.dataset.z)]);
const heightLabel = document.querySelector(".readout");
const meters = (v) => v.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
const tau = Math.PI * 2;
function path(points, color, width) {
  g.beginPath();
  for (const [x, z] of points) g.lineTo(x, z);
  if (width) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  } else {
    g.fillStyle = color;
    g.fill();
  }
}
const base = document.createElement("canvas");
base.width = map.width;
base.height = map.height;
function terrain() {
  g.setTransform(2, 0, 0, 2, 594, 560);
  g.fillStyle = "#99c6ca";
  g.fillRect(-297, -280, 550, 550);
  const shore = (z, dz, n) =>
    Array.from({ length: n }, (_, i) => [site.shore(z + i * dz), z + i * dz]);
  path([...shore(-285, 1, 562), [260, 276], [260, -285]], "#cbd8b9");
  for (let x = -199; x < 0; x += 2)
    for (let z = -280; z < 270; z += 2) {
      if (x < site.shore(z)) continue;
      const h = site.height(x, z);
      g.fillStyle = `rgba(70,102,52,${Math.max(0, Math.min(0.24, (19 - h) * 0.012))})`;
      g.fillRect(x, z, 2, 2);
    }
  site.drawSpit(g, "#b6ad98", "#a19a82");
  path([...shore(-66, 1, 124), [-103, 29], [-103, -50]], "#f2dbac");
  for (const [w, p] of site.paths)
    path(p, w >= 5 ? "#fffcef" : "#faf3d8", Math.max(w, 2));
  site.drawYard(g, "#bdb9ac");
  path(
    [
      [site.boothEast, -77],
      [site.wallX, -77],
      [site.wallX, site.wallZ],
      [site.wallEnd, site.wallZ],
    ],
    "#806d56",
    1.3,
  );
  for (const p of site.piers) path(p, "#604c39", 2.5);
  g.fillStyle = "#786961";
  for (const r of [
    [-8, -20, 16, 50],
    [site.south.west, 30, site.south.east-site.south.west, site.south.depth],
    [.24,site.south.end,2.52,site.south.toe-site.south.end],
    [-18, -64, 27, 42],
    [86, -85, 16, 52],
    [-14, -121, 12, 20],
    [0.15, -82, 11, 10],
    [site.tentX - 3, site.tentZ - 3, 6, 6],
    [66, 56, 18, 10],
  ])
    g.fillRect(...r);
  site.perimeter.draw(g, "#44625c", "#7b8b65");
  g.font = "italic 14px Georgia";
  g.fillStyle = "#215456";
  g.fillText("Матырское", -266, 10);
  g.fillText("водохранилище", -268, 28);
  g.font = "bold 12px Arial";
  g.fillStyle = "#304f40";
  g.fillText("С ↑", 201, -234);
  g.fillText("50 м", 157, 227);
  g.fillRect(149, 232, 50, 2);
  base.getContext("2d").drawImage(map, 0, 0);
}
function marker() {
  const [type, ...data] = location.hash.slice(1).split("/");
  const [x, z, y, angle, pitch, floor] = data.map(Number);
  if (
    type !== "point" ||
    data.length !== 6 ||
    !data.every((n) => n !== "" && Number.isFinite(Number(n)))
  )
    return;
  g.save();
  g.translate(x, z);
  g.rotate((angle * Math.PI) / 180);
  path(
    [
      [-9, 10],
      [0, -14],
      [9, 10],
      [0, 6],
      [-9, 10],
    ],
    "#d65525",
  );
  g.strokeStyle = "white";
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  document.querySelector("#location").textContent =
    `Точка из прогулки · X ${meters(x)} · Z ${meters(z)} · высота ${meters(y)} м · направление ${meters(angle)}°` +
    (floor > 1 ? ` · этаж ${floor}` : "");
}
function draw(selected = -1) {
  g.resetTransform();
  g.drawImage(base, 0, 0);
  g.setTransform(2, 0, 0, 2, 594, 560);
  g.textAlign = "center";
  g.font = "bold 12px Arial";
  pins.forEach(([x, z], i) => {
    const hot = selected === i;
    g.beginPath();
    g.arc(x, z, hot ? 12 : 10, 0, tau);
    g.fillStyle = hot ? "#ae4822" : "#1c483e";
    g.fill();
    g.fillStyle = "white";
    g.fillText(i + 1, x, z + 4);
    links[i].classList.toggle("near", hot);
  });
  marker();
}
function point(e) {
  const r = map.getBoundingClientRect();
  const x = ((e.clientX - r.left) * 550) / r.width - 297,
    z = ((e.clientY - r.top) * 550) / r.height - 280;
  const near = pins.findIndex(([a, b]) => Math.hypot(x - a, z - b) < 11);
  const h = site.height(x, z);
  heightLabel.textContent =
    near >= 0
      ? links[near].innerText.replace(/\s+/g, " ").trim()
      : `X ${meters(x)} · Z ${meters(z)} · ${h < 0 ? "Вода" : "Высота земли " + meters(h) + " м над водой"}`;
  map.style.cursor = near >= 0 ? "pointer" : "crosshair";
  draw(near);
  return near;
}
terrain();
draw();
map.onpointermove = point;
map.onpointerleave = () => {
  draw();
  heightLabel.textContent = "";
};
map.onclick = (e) => {
  const i = point(e);
  if (i >= 0) links[i].click();
};
window.onhashchange = () => draw();
links.forEach((a, i) => {
  a.onmouseenter = a.onfocus = () => draw(i);
  a.onmouseleave = a.onblur = () => draw();
});
