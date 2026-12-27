const gallery = document.querySelector("dialog");
const frames = [...document.querySelectorAll("figure")];
const caption = gallery.querySelector(".caption");
let current = 0;
function showView(index) {
  current = (index + frames.length) % frames.length;
  const frame = frames[current];
  const title = frame.querySelector("h3").textContent;
  const image = gallery.querySelector("img");
  image.src = frame.querySelector("img").src;
  image.alt = title;
  gallery.querySelector("a").href = frame.querySelector("a").href;
  caption.textContent = `${current + 1} / ${frames.length} · ${title}`;
  if (!gallery.open) gallery.showModal();
}
frames.forEach(
  (frame, i) => (frame.querySelector("button").onclick = () => showView(i)),
);
gallery.querySelector("#prev").onclick = () => showView(current - 1);
gallery.querySelector("#next").onclick = () => showView(current + 1);
gallery.querySelector("#close").onclick = () => gallery.close();
gallery.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") showView(current + 1);
  if (event.key === "ArrowLeft") showView(current - 1);
});
gallery.addEventListener("click", (event) => {
  if (event.target === gallery) gallery.close();
});
