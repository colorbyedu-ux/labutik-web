async function startShowreel(){
  const stage = document.getElementById("video-stage");
  const label = document.getElementById("project-label");
  try {
    const response = await fetch("/api/videos");
    if (!response.ok) throw new Error("Vimeo no disponible");
    const videos = await response.json();
    const usable = Array.isArray(videos) ? videos.map(video => {
      const match = String(video.url || "").match(/vimeo\.com\/(?:video\/)?(\d+)/);
      return match ? {...video, id: match[1]} : null;
    }).filter(Boolean) : [];
    if (!usable.length) {
      stage.innerHTML = "";
      label.textContent = "MADRID · WORLDWIDE";
      return;
    }
    let current = 0;
    function showVideo(index) {
      const video = usable[index];
      const layer = document.createElement("div");
      layer.className = "video-layer";
      const iframe = document.createElement("iframe");
      iframe.src = `https://player.vimeo.com/video/${video.id}?background=1&autoplay=1&muted=1&loop=1&title=0&byline=0&portrait=0&autopause=0`;
      iframe.allow = "autoplay; fullscreen; picture-in-picture";
      iframe.title = "Vídeo de LABUTIK";
      layer.appendChild(iframe);
      stage.appendChild(layer);
      requestAnimationFrame(() => layer.classList.add("active"));
      label.textContent = (video.title || "LABUTIK").toUpperCase();
      const old = stage.querySelectorAll(".video-layer:not(:last-child)");
      setTimeout(() => old.forEach(item => item.remove()), 1700);
    }
    showVideo(current);
    if (usable.length > 1) {
      setInterval(() => {
        current = (current + 1) % usable.length;
        showVideo(current);
      }, 18000);
    }
  } catch (error) {
    label.textContent = "MADRID · WORLDWIDE";
  }
}
startShowreel();
