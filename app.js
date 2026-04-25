const app = document.getElementById('app');
let events = [];

// Router básico
const routes = {
  '/': renderCatalog,
  '/contacto': renderContact,
  '/event/:id': renderDetail
};

async function init() {
  try {
    const res = await fetch('events.json');
    events = await res.json();
    handleRoute();
    window.addEventListener('hashchange', handleRoute);
  } catch (e) {
    app.innerHTML = `<p>Error cargando eventos. Revisa events.json</p>`;
  }
}

function handleRoute() {
  const hash = location.hash.slice(1) || '/';
  app.focus();

  if (hash.startsWith('/event/')) {
    const id = hash.split('/')[2];
    renderDetail(id);
  } else if (routes[hash]) {
    routes[hash]();
  } else {
    render404();
  }
}

function renderCatalog() {
  const cards = events.map(evt => `
    <article class="card" role="article" aria-labelledby="title-${evt.id}">
      <img src="https://placehold.co/400x200/1E293B/94A3B8?text=${encodeURIComponent(evt.title)}"
           alt="Portada de ${evt.title}">
      <div class="card-body">
        ${evt.soldOut? '<span class="badge-soldout">SOLD OUT</span>' : ''}
        <span class="card-category">${evt.category}</span>
        <h3 id="title-${evt.id}">${evt.title}</h3>
        <p class="card-meta">${evt.venue}, ${evt.city}</p>
        <p class="card-meta">${formatDate(evt.datetime)}</p>
        <p class="card-price">Desde ${formatPrice(evt.priceFrom, evt.currency)}</p>
        <a href="#/event/${evt.id}" class="btn" aria-label="Ver detalle de ${evt.title}">
          Ver detalle
        </a>
      </div>
    </article>
  `).join('');

  app.innerHTML = `
    <section aria-label="Listado de eventos">
      <h2>Próximos eventos</h2>
      <div class="grid">${cards}</div>
    </section>
  `;
}

function renderDetail(id) {
  const evt = events.find(e => e.id === id);
  if (!evt) return render404();

  // Simulamos 3 imágenes para la galería
  const galleryImgs = [
    `https://placehold.co/600x400/6D28D9/FFFFFF?text=${encodeURIComponent(evt.title)}`,
    `https://placehold.co/300x200/1E293B/94A3B8?text=Foto+1`,
    `https://placehold.co/300x200/1E293B/94A3B8?text=Foto+2`
  ];

  app.innerHTML = `
    <article class="event-detail">
      <a href="#/" class="btn" style="margin-bottom:1rem;">&larr; Volver</a>
      <div class="gallery">
        ${galleryImgs.map((src, i) => `<img src="${src}" alt="Imagen ${i+1} de ${evt.title}">`).join('')}
      </div>

      <div class="detail-grid">
        <div class="detail-info">
          <h2>${evt.title}</h2>
          <p><strong>Categoría:</strong> ${evt.category}</p>
          <p><strong>Artistas:</strong> ${evt.artists.join(', ')}</p>
          <p><strong>Descripción:</strong> ${evt.description}</p>

          <h3 style="margin-top:2rem;">Venue</h3>
          <p>${evt.venue}, ${evt.city}</p>
          <img src="https://placehold.co/600x300/1E293B/94A3B8?text=Mapa+${encodeURIComponent(evt.venue)}"
               alt="Mapa estático de ${evt.venue}" style="width:100%; border-radius:12px; margin-top:0.5rem;">

          <h3 style="margin-top:2rem;">Políticas</h3>
          <p><strong>Edad:</strong> ${evt.policies.age}</p>
          <p><strong>Reembolso:</strong> ${evt.policies.refund}</p>
        </div>

        <aside class="detail-aside">
          <h3>${formatDate(evt.datetime)}</h3>
          <p style="color:var(--text-muted);">${evt.venue}</p>
          <p style="margin:1rem 0; font-size:1.5rem; font-weight:700;">
            ${formatPrice(evt.priceFrom, evt.currency)}
          </p>
          <p><strong>Cupos disponibles:</strong> ${evt.soldOut? 'Agotado' : evt.stock}</p>
          <button class="btn" style="width:100%; margin-top:1rem;" ${evt.soldOut? 'disabled' : ''}>
            ${evt.soldOut? 'Agotado' : 'Comprar entrada'}
          </button>
        </aside>
      </div>
    </article>
  `;
}

function renderContact() {
  app.innerHTML = `
    <section style="max-width:600px; margin:2rem auto;">
      <h2>Formulario de Contacto</h2>
      <div id="form-message"></div>
      <form id="contact-form" novalidate>
        <div class="form-group">
          <label for="nombre">Nombre *</label>
          <input type="text" id="nombre" name="nombre" required aria-required="true">
          <div class="error" id="err-nombre"></div>
        </div>
        <div class="form-group">
          <label for="correo">Correo *</label>
          <input type="email" id="correo" name="correo" required aria-required="true">
          <div class="error" id="err-correo"></div>
        </div>
        <div class="form-group">
          <label for="consulta">Consulta *</label>
          <textarea id="consulta" name="consulta" rows="5" required aria-required="true"></textarea>
          <div class="error" id="err-consulta"></div>
        </div>
        <button type="submit" class="btn">Enviar</button>
      </form>
    </section>
  `;

  document.getElementById('contact-form').addEventListener('submit', handleForm);
}

function handleForm(e) {
  e.preventDefault();
  const msg = document.getElementById('form-message');
  msg.innerHTML = '';

  const nombre = document.getElementById('nombre').value.trim();
  const correo = document.getElementById('correo').value.trim();
  const consulta = document.getElementById('consulta').value.trim();

  let valid = true;

  // Validaciones
  document.getElementById('err-nombre').textContent = '';
  document.getElementById('err-correo').textContent = '';
  document.getElementById('err-consulta').textContent = '';

  if (!nombre) {
    document.getElementById('err-nombre').textContent = 'El nombre es obligatorio';
    valid = false;
  }
  if (!correo) {
    document.getElementById('err-correo').textContent = 'El correo es obligatorio';
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    document.getElementById('err-correo').textContent = 'Ingresa un correo válido';
    valid = false;
  }
  if (!consulta) {
    document.getElementById('err-consulta').textContent = 'La consulta es obligatoria';
    valid = false;
  }

  if (valid) {
    msg.innerHTML = '<div class="success">Sus datos han sido enviados correctamente.</div>';
    e.target.reset();
  }
}

function render404() {
  app.innerHTML = `<h2>404 - Página no encontrada</h2><a href="#/" class="btn">Ir al inicio</a>`;
}

// Utils
function formatDate(iso) {
  return new Date(iso).toLocaleString('es-PE', {
    dateStyle: 'full',
    timeStyle: 'short'
  });
}

function formatPrice(price, currency) {
  if (price === 0) return 'Gratis';
  return new Intl.NumberFormat('es-PE', { style: 'currency', currency }).format(price);
}

init();


// 3. VISTA: CATÁLOGO
function renderCatalogo() {
  const eventosFiltrados = eventos.filter((e) => {
    const matchBusqueda =
      e.title.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
      e.city.toLowerCase().includes(filtros.busqueda.toLowerCase());
    const matchCategoria =
      !filtros.categoria || e.category === filtros.categoria;
    return matchBusqueda && matchCategoria;
  });

  const categorias = [...new Set(eventos.map((e) => e.category))];

  app.innerHTML = `
        <h1>Cartelera de Eventos</h1>
        <div class="filters" role="search">
            <input type="text" id="busqueda" placeholder="Buscar por título o ciudad..." 
                   aria-label="Buscar eventos" value="${filtros.busqueda}">
            <select id="categoria" aria-label="Filtrar por categoría">
                <option value="">Todas las categorías</option>
                ${categorias
                  .map(
                    (c) =>
                      `<option value="${c}" ${
                        filtros.categoria === c ? "selected" : ""
                      }>${c}</option>`
                  )
                  .join("")}
            </select>
        </div>
        <div class="grid" role="list">
            ${eventosFiltrados
              .map(
                (evento) => `
                <article class="card" role="listitem">
                    <img src="${evento.images[0]}" alt="${evento.title}">
                    <div class="card-body">
                        <span class="badge ${evento.soldOut ? "sold-out" : ""}">
                            ${evento.soldOut ? "SOLD OUT" : evento.category}
                        </span>
                        <h2 class="card-title">${evento.title}</h2>
                        <p><strong>${evento.venue}, ${evento.city}</strong></p>
                        <p>${new Date(evento.datetime).toLocaleDateString(
                          "es-PE",
                          {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}</p>
                        <p>Desde ${evento.currency} ${evento.priceFrom.toFixed(
                  2
                )}</p>
                        <a href="#/event/${
                          evento.id
                        }" class="btn" aria-label="Ver detalle de ${
                  evento.title
                }">
                            Ver detalle
                        </a>
                    </div>
                </article>
            `
              )
              .join("")}
        </div>
    `;

  // Event listeners para filtros + guardar estado en URL
  document.getElementById("busqueda").addEventListener("input", (e) => {
    filtros.busqueda = e.target.value;
    actualizarURL();
    renderCatalogo();
  });

  document.getElementById("categoria").addEventListener("change", (e) => {
    filtros.categoria = e.target.value;
    actualizarURL();
    renderCatalogo();
  });
}

function actualizarURL() {
  const params = new URLSearchParams();
  if (filtros.busqueda) params.set("q", filtros.busqueda);
  if (filtros.categoria) params.set("cat", filtros.categoria);
  const newHash = params.toString() ? `#/?${params}` : "#/";
  history.replaceState(null, "", newHash);
}

// 4. VISTA: DETALLE
function renderDetalle(id) {
  const evento = eventos.find((e) => e.id === id);
  if (!evento) return render404();

  app.innerHTML = `
        <article class="evento-detalle">
            <a href="#/" class="btn" style="background:#64748b">&larr; Volver</a>
            <h1>${evento.title}</h1>
            <span class="badge ${evento.soldOut ? "sold-out" : ""}">
                ${evento.soldOut ? "SOLD OUT" : evento.category}
            </span>
            
            <div class="galeria">
                ${evento.images
                  .slice(0, 3)
                  .map(
                    (img) => `
                    <img src="${img}" alt="Imagen de ${evento.title}">
                `
                  )
                  .join("")}
            </div>

            <p><strong>Descripción:</strong> ${evento.description}</p>
            <p><strong>Artistas:</strong> ${evento.artists.join(", ")}</p>
            <p><strong>Lugar:</strong> ${evento.venue}, ${evento.city}</p>
            <p><strong>Fecha:</strong> ${new Date(
              evento.datetime
            ).toLocaleString("es-PE")}</p>
            <p><strong>Políticas:</strong> Edad ${evento.policies.age} | ${
    evento.policies.refund
  }</p>
            <p><strong>Cupos disponibles:</strong> ${
              evento.soldOut ? "Agotado" : evento.stock
            }</p>
            <p><strong>Precio desde:</strong> ${
              evento.currency
            } ${evento.priceFrom.toFixed(2)}</p>

            <img src="https://maps.googleapis.com/maps/api/staticmap?center=${encodeURIComponent(
              evento.venue + "," + evento.city
            )}&zoom=15&size=600x300&key=DEMO" 
                 alt="Mapa de ${
                   evento.venue
                 }" style="width:100%; margin-top:1rem; border-radius:0.5rem;">
        </article>
    `;
}

// 5. VISTA: CONTACTO
function renderContacto() {
  app.innerHTML = `
        <h1>Formulario de Contacto</h1>
        <form id="formContacto" class="evento-detalle">
            <div class="form-group">
                <label for="nombre">Nombre *</label>
                <input type="text" id="nombre" required>
            </div>
            <div class="form-group">
                <label for="correo">Correo *</label>
                <input type="email" id="correo" required>
            </div>
            <div class="form-group">
                <label for="consulta">Consulta *</label>
                <textarea id="consulta" rows="5" required></textarea>
            </div>
            <button type="submit" class="btn">Enviar</button>
            <div id="mensaje"></div>
        </form>
    `;

  document.getElementById("formContacto").addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = document.getElementById("nombre").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const consulta = document.getElementById("consulta").value.trim();
    const mensaje = document.getElementById("mensaje");

    if (nombre && correo && consulta) {
      // Guardar en localStorage como pide el parcial
      const consultas = JSON.parse(localStorage.getItem("consultas") || "[]");
      consultas.push({
        nombre,
        correo,
        consulta,
        fecha: new Date().toISOString(),
      });
      localStorage.setItem("consultas", JSON.stringify(consultas));

      mensaje.innerHTML = `<div class="alert alert-success">Sus datos han sido enviados correctamente</div>`;
      e.target.reset();
    } else {
      mensaje.innerHTML = `<div class="alert alert-error">Por favor completa todos los campos</div>`;
    }
  });
}

function render404() {
  app.innerHTML = `<h1>404 - Página no encontrada</h1><a href="#/" class="btn">Volver al inicio</a>`;
}

// INICIALIZAR
window.addEventListener("hashchange", router);
window.addEventListener("load", () => {
  // Leer filtros de URL al cargar
  const params = new URLSearchParams(location.hash.split("?")[1]);
  filtros.busqueda = params.get("q") || "";
  filtros.categoria = params.get("cat") || "";
  cargarEventos();
});
