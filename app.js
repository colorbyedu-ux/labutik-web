
let videos = [];
let reelTimer = null;
let reelIndex = 0;

async function loadVideos() {
  const response = await fetch("/api/videos");
  if (!response.ok) throw new Error("No se pudieron cargar los vídeos");
  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

function vimeoId(url) {
  const match = String(url || "").match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return match ? match[1] : null;
}

function startShowreel(items) {
  const stage = document.getElementById("showreel");
  const usable = items.filter(item => item.thumbnail);

  if (!usable.length) {
    document.getElementById("hero-error").hidden = false;
    return;
  }

  stage.innerHTML = "";
  stage.style.position = "relative";
  stage.style.overflow = "hidden";

  let lastIndex = -1;

  function showNext() {
    let index;

    do {
      index = Math.floor(Math.random() * usable.length);
    } while (usable.length > 1 && index === lastIndex);

    lastIndex = index;

    const item = usable[index];
    const image = new Image();

    image.onload = () => {
      const frame = document.createElement("div");

      frame.style.cssText = `
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
      `;

      const background = new Image();
      background.src = item.thumbnail;
      background.alt = "";
      background.style.cssText = `
        position: absolute;
        inset: -8%;
        width: 116%;
        height: 116%;
        object-fit: cover;
        object-position: center;
        filter: blur(28px) brightness(0.65);
        transform: scale(1.08);
      `;

      image.alt = "";
      image.style.cssText = `
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
        object-position: center center;
        transform: scale(1.08);
        display: block;
      `;

      frame.appendChild(background);
      frame.appendChild(image);

      stage.replaceChildren(frame);

      document.getElementById("reel-status").textContent =
        `SHOWREEL · ${String(index + 1).padStart(2, "0")}/${String(usable.length).padStart(2, "0")}`;

      reelTimer = setTimeout(showNext, 1200);
    };

    image.onerror = () => {
      reelTimer = setTimeout(showNext, 1200);
    };

    image.src = item.thumbnail;
  }

  if (reelTimer) {
    clearTimeout(reelTimer);
  }

  showNext();
}

function renderFilms(items) {
  const grid = document.getElementById("film-grid");
  const usable = items.filter(item => vimeoId(item.url));

  if (!usable.length) {
    grid.innerHTML = '<p class="loading">No se han encontrado vídeos.</p>';
    return;
  }

  grid.innerHTML = "";

  usable.forEach(item => {
    const id = vimeoId(item.url);
    const card = document.createElement("article");
    card.className = "film-card";

    const link = document.createElement("a");
    link.className = "film-thumb";
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.style.position = "relative";

    const width = Number(item.width) || 16;
    const height = Number(item.height) || 9;
    link.style.aspectRatio = `${width} / ${height}`;

    const iframe = document.createElement("iframe");
    iframe.src = `https://player.vimeo.com/video/${id}?background=1&autoplay=1&muted=1&loop=1&title=0&byline=0&portrait=0&autopause=0`;
    iframe.allow = "autoplay; fullscreen; picture-in-picture";
    iframe.loading = "lazy";
    iframe.title = item.title || "Proyecto LABUTIK";

    iframe.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;";

    card.appendChild(link);
    link.appendChild(iframe);

    const title = document.createElement("h3");
    title.className = "film-title";
    title.textContent = item.title || "Proyecto LABUTIK";

    card.appendChild(title);
    grid.appendChild(card);
  });
}

function setupNavigation() {
  document.querySelectorAll("[data-page]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();

      const page = link.dataset.page;

      document.querySelectorAll(".page").forEach(section => {
        section.classList.toggle("active-page", section.id === page);
      });

      document.querySelectorAll(".nav-link").forEach(nav => {
        nav.classList.toggle("active", nav.dataset.page === page);
      });

      history.replaceState(null, "", page === "home" ? "#home" : "#works");
      window.scrollTo(0, 0);
    });
  });

  if (location.hash === "#works") {
    document.querySelector('[data-page="works"]').click();
  }
}

(async function init() {
  setupNavigation();

  try {
    videos = await loadVideos();
    startShowreel(videos);
    renderFilms(videos);
  } catch (error) {
    document.getElementById("hero-error").hidden = false;
    document.getElementById("film-grid").innerHTML =
      '<p class="loading">No se han podido cargar los proyectos. Comprueba la conexión con Vimeo.</p>';
  }
})();
