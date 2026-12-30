
let videos = [];
let reelTimer = null;

async function loadVideos() {
  const response = await fetch("/api/videos");

  if (!response.ok) {
    throw new Error("No se pudieron cargar los vídeos");
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

function vimeoId(url) {
  const match = String(url || "").match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return match ? match[1] : null;
}

/* =================================
   SHOWREEL DE IMÁGENES
   ================================= */

function startShowreel(items) {
  const stage = document.getElementById("showreel");
  const status = document.getElementById("reel-status");
  const error = document.getElementById("hero-error");

  if (!stage || !status) {
    console.error("No se encuentra el contenedor del showreel.");
    return;
  }

  const usable = items.filter(item => item.thumbnail);

  if (!usable.length) {
    if (error) error.hidden = false;
    return;
  }

  if (reelTimer) {
    clearTimeout(reelTimer);
    reelTimer = null;
  }

  stage.replaceChildren();
  stage.style.display = "block";
  stage.style.position = "absolute";
  stage.style.inset = "0";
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
        inset: -10%;
        width: 120%;
        height: 120%;
        object-fit: cover;
        object-position: center;
        filter: blur(30px) brightness(0.55);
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
        transform: scale(1.16);
        display: block;
      `;

      frame.appendChild(background);
      frame.appendChild(image);

      stage.replaceChildren(frame);

      status.textContent =
        `SHOWREEL · ${String(index + 1).padStart(2, "0")}/${String(usable.length).padStart(2, "0")}`;

      reelTimer = setTimeout(showNext, 1800);
    };

    image.onerror = () => {
      reelTimer = setTimeout(showNext, 1800);
    };

    image.src = item.thumbnail;
  }

  showNext();
}

/* =================================
   WORKS
   ================================= */

function renderFilms(items) {
  const grid = document.getElementById("film-grid");

  if (!grid) return;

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

    iframe.src =
      `https://player.vimeo.com/video/${id}?background=1&autoplay=1&muted=1&loop=1&title=0&byline=0&portrait=0&autopause=0`;

    iframe.allow = "autoplay; fullscreen; picture-in-picture";
    iframe.loading = "lazy";
    iframe.title = item.title || "Proyecto LABUTIK";

    iframe.style.cssText = `
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      border: 0;
      pointer-events: none;
    `;

    link.appendChild(iframe);
    card.appendChild(link);

    const title = document.createElement("h3");
    title.className = "film-title";
    title.textContent = item.title || "Proyecto LABUTIK";

    card.appendChild(title);
    grid.appendChild(card);
  });
}

/* =================================
   NAVEGACIÓN
   ================================= */

function setupNavigation() {
  document.querySelectorAll("[data-page]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();

      const page = link.dataset.page;

      document.querySelectorAll(".page").forEach(section => {
        section.classList.toggle(
          "active-page",
          section.id === page
        );
      });

      document.querySelectorAll(".nav-link").forEach(nav => {
        nav.classList.toggle(
          "active",
          nav.dataset.page === page
        );
      });

      history.replaceState(
        null,
        "",
        page === "home" ? "#home" : "#works"
      );

      window.scrollTo(0, 0);
    });
  });

  if (location.hash === "#works") {
    const worksLink = document.querySelector('[data-page="works"]');

    if (worksLink) worksLink.click();
  }
}

/* =================================
   INICIO
   ================================= */

(async function init() {
  setupNavigation();

  try {
    videos = await loadVideos();

    startShowreel(videos);
    renderFilms(videos);

  } catch (error) {
    console.error("Error al iniciar LaBuTiK:", error);

    const heroError = document.getElementById("hero-error");
    const filmGrid = document.getElementById("film-grid");

    if (heroError) heroError.hidden = false;

    if (filmGrid) {
      filmGrid.innerHTML =
        '<p class="loading">No se han podido cargar los proyectos. Comprueba la conexión con Vimeo.</p>';
    }
  }
})();
