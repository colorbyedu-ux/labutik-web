async function loadVideos(){
  const grid=document.getElementById("video-grid");
  const note=document.getElementById("video-note");
  try{
    const response=await fetch("/api/videos");
    if(!response.ok) throw new Error("No se pudo consultar Vimeo");
    const videos=await response.json();
    if(!Array.isArray(videos)||videos.length===0){grid.innerHTML='<p class="loading">Todavía no hay vídeos públicos disponibles.</p>';return;}
    grid.innerHTML=videos.map(video=>`
      <a class="video-card" href="${video.url}" target="_blank" rel="noopener">
        <div class="thumb"><img src="${video.thumbnail}" alt="" loading="lazy"><span class="play">▶</span></div>
        <div class="video-title"><span>${escapeHtml(video.title)}</span><span>↗</span></div>
      </a>`).join("");
    note.textContent="Proyectos públicos de Vimeo · LABUTIK";
  }catch(error){
    grid.innerHTML='<p class="loading">La galería de Vimeo estará disponible cuando configuremos la conexión segura.</p>';
    note.textContent="No se ha podido cargar Vimeo todavía.";
  }
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
loadVideos();