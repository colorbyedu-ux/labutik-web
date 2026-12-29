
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

function vimeoPlayerUrl(id) {
  return `https://player.vimeo.com/video/${id}?autoplay=1&muted=1&loop=1&title=0&byline=0&portrait=0&autopause=0&playsinline=1`;
}

function startShowreel(items) {
  const stage = document.getElementById("showreel");
  const usable = items.filter(item => vimeoId(item.url));

  if (!usable.length) {
    document.getElementById("hero-error").hidden = false;
    return;
  }

  function showNext() {
    const item = usable[reelIndex % usable.length];
    const id = vimeoId(item.url);
    const layer = document.createElement("div");
    layer.className = "reel-layer";

    const iframe = document.createElement("iframe");
    iframe.src = `https://player.vimeo.com/video/${id}?background=1&autoplay=1&muted=1&loop=1&title=0&byline=0&portrait=0&autopause=0`;
    iframe.allow = "autoplay; fullscreen; picture-in-picture";
    iframe.title = "Showreel LABUTIK";

    layer.appendChild(iframe);
    stage.appendChild(layer);

    requestAnimationFrame(() => layer.classList.add("visible"));

    const previous = stage.querySelectorAll(".reel-layer:not(:last-child)");
    setTimeout(() => previous.forEach(node => node.remove()), 1800);

    reelIndex = (reelIndex + 1) % usable.length;

    document.getElementById("reel-status").textContent =
      `SHOWREEL · ${String(reelIndex).padStart(2, "0")}/${String(usable.length).padStart(2, "0")}`;
  }

  showNext();
  if (usable.length > 1) reelTimer = setInterval(showNext, 18000);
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

    const img = document.createElement("img");
    img.src = item.thumbnail || "";
    img.alt = item.title || "Proyecto LABUTIK";
    img.loading = "lazy";
    img.style.cssText = "width:100%;height:auto;display:block;object-fit:contain;";

    link.appendChild(img);

    let iframe = null;
    let hovered = false;

    function playVideo() {
      if (iframe) return;

      iframe = document.createElement("iframe");
      iframe.src = vimeoPlayerUrl(id);
      iframe.allow = "autoplay; fullscreen; picture-in-picture";
      iframe.title = item.title || "Proyecto LABUTIK";
      iframe.style.cssText =
        "position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;background:#000;";

      link.appendChild(iframe);
    }

    function stopVideo() {
      if (iframe) {
        iframe.remove();
        iframe = null;
      }
    }

    function updateRandomState() {
      if (hovered) {
        playVideo();
      } else if (Math.random() < 0.35) {
        playVideo();
      } else {
        stopVideo();
      }
    }

    card.addEventListener("mouseenter", () => {
      hovered = true;
      playVideo();
    });

    card.addEventListener("mouseleave", () => {
      hovered = false;
      updateRandomState();
    });

    card.addEventListener("focusin", () => {
      hovered = true;
      playVideo();
    });

    card.addEventListener("focusout", () => {
      hovered = false;
      updateRandomState();
    });

    const title = document.createElement("h3");
    title.className = "film-title";
    title.textContent = item.title || "Proyecto LABUTIK";

    card.appendChild(link);
    card.appendChild(title);
    grid.appendChild(card);

    if (Math.random() < 0.35) {
      playVideo();
    }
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

