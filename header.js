import { supabase } from "./supabase.js";

// Ajusta las rutas según la página desde la que se carga
const enAdmin = location.pathname.includes("/admin/");
const raiz = enAdmin ? "../" : "./";
const actual = location.pathname.split("/").pop();

const ADMIN = [
  ["odontologos.html", "Odontólogos"],
  ["usuarios.html", "Usuarios"],
  ["laboratorios.html", "Laboratorios"],
  ["prestaciones.html", "Prestaciones"],
  ["categorias_prestaciones.html", "Categorías de prestaciones"],
];

const enAdministracion = ADMIN.some(([f]) => actual === f);
const enlace = (f, texto) =>
  `<a href="${raiz}${f}" class="${actual === f.split("/").pop() ? "on" : ""}">${texto}</a>`;

const ICONO_DIENTE = (color) => `
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round">
  <path d="M7 3c-2.2 0-4 1.8-4 4.2 0 2.1.9 3.5 1.6 5.3.6 1.6.9 3.3 1.3 5.1 .3 1.4 1.1 2.4 2.1 2.4 1.3 0 1.4-2 2-3.5 .3-.7 .7-1 1-1 s .7 .3 1 1 c .6 1.5 .7 3.5 2 3.5 1 0 1.8-1 2.1-2.4 .4-1.8 .7-3.5 1.3-5.1 .7-1.8 1.6-3.2 1.6-5.3 C21 4.8 19.2 3 17 3 c-1.5 0-2.5 .7-5 .7 S8.5 3 7 3z"/>
</svg>`;

const ICONO_BUSCAR = `
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round">
  <circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>
</svg>`;

const ICONO_AUDIFONOS = `
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round">
  <path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/>
</svg>`;

const css = `
.hdr-bar{background:#1174d6;color:#fff;height:52px;display:flex;align-items:center;gap:4px;padding:0 14px;font-family:Inter,"Segoe UI",Roboto,Arial,sans-serif;font-size:14px;position:relative;z-index:50}
.hdr-logo{display:flex;align-items:center;justify-content:center;width:32px;height:32px;margin-right:10px}
.hdr-item{color:#fff;text-decoration:none;padding:8px 12px;border-radius:6px;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center}
.hdr-item:hover{background:rgba(255,255,255,.12)}
.hdr-item.on{background:#fff;color:#1174d6;font-weight:600}
.hdr-item sup{font-size:9px;margin-left:2px;line-height:0}
.hdr-sp{flex:1}
.dd{position:relative}
.dd.on > .hdr-item{background:#fff;color:#1174d6;font-weight:600}
.dd-menu{display:none;position:absolute;top:100%;left:0;background:#fff;color:#333;border-radius:6px;min-width:230px;box-shadow:0 6px 16px rgba(0,0,0,.18);padding:6px 0}
.dd-menu a{display:block;padding:9px 14px;color:#333;text-decoration:none;white-space:nowrap}
.dd-menu a:hover{background:#eef4ff;color:#1174d6}
.dd-menu a.on{color:#1174d6;font-weight:600}
.dd:hover .dd-menu,.dd.abierto .dd-menu{display:block}
.dd-der .dd-menu{left:auto;right:0;min-width:200px}
.hdr-search{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.15);border-radius:6px;width:250px;height:34px;padding:0 10px}
.hdr-search input{background:transparent;border:0;color:#fff;outline:none;flex:1;min-width:0;font-size:13px;font-family:inherit}
.hdr-search input::placeholder{color:rgba(255,255,255,.8)}
.hdr-kbd{font-size:11px;background:rgba(255,255,255,.2);border-radius:3px;padding:1px 6px;font-weight:600}
.hdr-icono{width:34px;height:34px;border-radius:6px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.15);border:0;cursor:pointer;margin-left:6px}
.hdr-sede{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.15);border-radius:6px;padding:4px 10px 4px 4px;font-weight:600;font-size:13px;margin-left:6px;white-space:nowrap}
.hdr-sede-logo{width:26px;height:26px;background:#fff;border-radius:5px;display:flex;align-items:center;justify-content:center}
.hdr-avatar{width:34px;height:34px;border-radius:50%;background:#dfe3e8;color:#333;font-weight:700;font-size:14px;border:0;cursor:pointer;margin-left:10px;display:flex;align-items:center;justify-content:center}
.hdr-nombre{padding:8px 14px;color:#6b7280;font-size:13px;border-bottom:1px solid #eee;margin-bottom:4px;white-space:nowrap}
.hdr-salir{display:block;width:calc(100% - 28px);margin:0 14px;text-align:left;background:none;border:0;padding:8px 0;color:#c00;cursor:pointer;font-size:14px;font-family:inherit}
.hdr-salir:hover{text-decoration:underline}
`;
document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);

// Usa <div id="header"> si existe en la página; si no, lo crea al inicio del body
let cont = document.getElementById("header");
if (!cont) {
  cont = document.createElement("div");
  cont.id = "header";
  document.body.prepend(cont);
}

cont.innerHTML = `
<div class="hdr-bar">
  <div class="hdr-logo">${ICONO_DIENTE("#fff")}</div>
  <a href="${raiz}agenda.html" class="hdr-item ${actual === "agenda.html" ? "on" : ""}">Agenda</a>
  <a href="${raiz}pacientes.html" class="hdr-item ${actual === "pacientes.html" ? "on" : ""}">Pacientes</a>
  <a href="${raiz}cajas.html" class="hdr-item ${actual === "cajas.html" ? "on" : ""}">Cajas y recaudación</a>
  <div class="dd ${enAdministracion ? "on" : ""}">
    <span class="hdr-item">Administración ▾</span>
    <div class="dd-menu">${ADMIN.map(([f, t]) => enlace("admin/" + f, t)).join("")}</div>
  </div>
  <span class="hdr-item">Reportes ▾</span>
  <span class="hdr-item">CRM ▾</span>
  <span class="hdr-item">Atom AI<sup>+</sup></span>

  <div class="hdr-sp"></div>

  <div class="hdr-search">
    ${ICONO_BUSCAR}
    <input id="hdrBuscar" placeholder="Buscar paciente">
    <span class="hdr-kbd">/</span>
  </div>
  <button class="hdr-icono" title="Soporte">${ICONO_AUDIFONOS}</button>
  <div class="hdr-sede"><span class="hdr-sede-logo">${ICONO_DIENTE("#1174d6")}</span>Sede - J.L. Bustamante ▾</div>
  <div class="dd dd-der" id="hdrCuenta">
    <button class="hdr-avatar" id="hdrAvatar">—</button>
    <div class="dd-menu">
      <div class="hdr-nombre" id="hdrUsuario">—</div>
      <button id="hdrSalir" class="hdr-salir">Cerrar sesión</button>
    </div>
  </div>
</div>`;

// Buscador: busca pacientes por nombre o documento y abre su último presupuesto
const inputBuscar = document.getElementById("hdrBuscar");
const escHtml = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const panel = document.createElement("div");
panel.style.cssText = "position:fixed;background:#fff;color:#333;" +
  "border:1px solid #dfe3e8;border-radius:4px;box-shadow:0 4px 10px rgba(0,0,0,.15);z-index:100;" +
  "min-width:340px;max-height:320px;overflow:auto;display:none";
document.body.appendChild(panel);

let temporizador = null;
let solicitud = 0;
// Caché de búsqueda: evita re-consultar y re-renderizar si el término es idéntico
let ultimaBusquedaTexto = "";
let ultimaBusquedaHtml = "";

const mostrarPanel = (html) => {
  const r = inputBuscar.getBoundingClientRect();
  panel.style.top = r.bottom + 2 + "px";
  panel.style.left = r.left + "px";
  panel.style.width = Math.max(r.width, 340) + "px";
  panel.innerHTML = html;
  panel.style.display = "block";
};
const cerrarPanel = () => {
  panel.style.display = "none";
  ultimaBusquedaTexto = "";
};

async function buscarPaciente(texto) {
  if (texto === ultimaBusquedaTexto && panel.style.display !== "none") return;
  const palabras = texto.toLowerCase().split(/\s+/).filter(Boolean);
  if (!palabras.length) return;
  const primera = palabras[0].replace(/[,()]/g, "");
  const id = ++solicitud;

  const { data, error } = await supabase.from("pacientes")
    .select("id, nombres, apellidos, numero_documento")
    .or(`nombres.ilike.%${primera}%,apellidos.ilike.%${primera}%,numero_documento.ilike.%${primera}%`)
    .limit(30);
  if (id !== solicitud) return;

  const mostrarSiCambia = (html) => {
    if (panel.style.display === "none" || texto !== ultimaBusquedaTexto || html !== ultimaBusquedaHtml) {
      ultimaBusquedaTexto = texto;
      ultimaBusquedaHtml = html;
      mostrarPanel(html);
    }
  };

  if (error) {
    mostrarSiCambia(`<div style="padding:10px;color:#c00">Error: ${escHtml(error.message)}</div>`);
    return;
  }

  // Si escribió varias palabras (por ejemplo nombre y apellido), todas deben coincidir
  const lista = (data || []).filter((p) =>
    palabras.every((w) => `${p.nombres} ${p.apellidos} ${p.numero_documento ?? ""}`.toLowerCase().includes(w)));

  if (!lista.length) {
    mostrarSiCambia(`<div style="padding:10px">Sin resultados para "${escHtml(texto)}"</div>`);
    return;
  }

  mostrarSiCambia(lista.map((p) =>
    `<a href="${raiz}pacientes.html?id=${p.id}&tab=trat" style="display:block;padding:8px 12px;color:#333;text-decoration:none;border-bottom:1px solid #eee">` +
    `${escHtml(p.nombres)} ${escHtml(p.apellidos)} <span style="color:#888;font-size:12px">${escHtml(p.numero_documento)}</span></a>`
  ).join(""));
}

inputBuscar.addEventListener("input", () => {
  clearTimeout(temporizador);
  const texto = inputBuscar.value.trim();
  if (!texto) { solicitud++; cerrarPanel(); return; }
  temporizador = setTimeout(() => buscarPaciente(texto), 250);
});

inputBuscar.addEventListener("keydown", (e) => {
  if (e.key === "Escape") return cerrarPanel();
  if (e.key === "Enter") {
    const primero = panel.querySelector("a");
    if (primero) location.href = primero.href;
  }
});

// Atajo "/" para enfocar el buscador, como en la referencia visual
document.addEventListener("keydown", (e) => {
  const enCampo = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName ?? "");
  if (e.key === "/" && !enCampo) { e.preventDefault(); inputBuscar.focus(); }
});

// Menú de cuenta (avatar): se abre con clic en móviles y se cierra al hacer clic fuera
const cuenta = document.getElementById("hdrCuenta");
document.getElementById("hdrAvatar").onclick = (e) => {
  e.stopPropagation();
  cuenta.classList.toggle("abierto");
};

document.addEventListener("click", (e) => {
  if (e.target !== inputBuscar && !panel.contains(e.target)) cerrarPanel();
  if (!cuenta.contains(e.target)) cuenta.classList.remove("abierto");
});

document.getElementById("hdrSalir").onclick = async () => {
  await supabase.auth.signOut();
  location.href = raiz + "index.html";
};

// Si la sesión se cierra o expira, volver al login (en vez de fallar consulta por consulta)
supabase.auth.onAuthStateChange((evento) => {
  if (evento === "SIGNED_OUT") location.href = raiz + "index.html";
});

// Protege la página: si no hay sesión, vuelve al login y muestra el nombre del usuario
(async () => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) { location.href = raiz + "index.html"; return; }
  const { data } = await supabase.from("usuarios")
    .select("nombres").eq("id", session.user.id).maybeSingle();
  const nombre = (data?.nombres ?? session.user.email ?? "Usuario").trim();
  document.getElementById("hdrUsuario").textContent = nombre.toUpperCase();
  document.getElementById("hdrAvatar").textContent = nombre.charAt(0).toUpperCase();
})();
