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

const css = `
.hdr-top{background:#1b8ccf;color:#fff;height:48px;display:flex;align-items:center;gap:16px;padding:0 16px;font-family:"Segoe UI",Roboto,Arial,sans-serif;font-size:14px}
.hdr-sp{flex:1}
.hdr-top input{flex:0 1 380px;height:32px;border:0;border-radius:4px;padding:0 10px;font-size:13px;font-family:inherit}
.hdr-sede{font-weight:600}
.hdr-top button{background:rgba(255,255,255,.2);color:#fff;border:0;border-radius:14px;padding:4px 12px;cursor:pointer}
.hdr-menu{background:#fff;height:44px;display:flex;align-items:center;gap:26px;padding:0 20px;border-bottom:1px solid #dfe3e8;font-family:"Segoe UI",Roboto,Arial,sans-serif;font-size:14px;color:#6b7280;position:relative;z-index:50}
.hdr-menu a{color:#6b7280;text-decoration:none}
.hdr-menu a.on{color:#1b8ccf;font-weight:600}
.dd{position:relative}
.dd-btn{cursor:pointer}
.dd.on .dd-btn{color:#1b8ccf;font-weight:600}
.dd-menu{display:none;position:absolute;top:100%;left:0;background:#fff;border:1px solid #dfe3e8;border-radius:4px;min-width:230px;box-shadow:0 4px 10px rgba(0,0,0,.1);padding:6px 0}
.dd-menu a{display:block;padding:8px 14px;color:#333;white-space:nowrap}
.dd-menu a:hover{background:#eef4ff;color:#1b8ccf}
.dd:hover .dd-menu{display:block}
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
<div class="hdr-top">
  <span class="hdr-sede">Sede - J.I. Bustamante ▾</span>
  <input id="hdrBuscar" placeholder="Busca pacientes por nombre o documento de ID">
  <span class="hdr-sp"></span>
  <span id="hdrUsuario">—</span>
  <button id="hdrSalir">Salir</button>
</div>
<nav class="hdr-menu">
  ${enlace("agenda.html", "Agenda")}
  <span>Pacientes</span>
  <span>Cajas</span>
  <span>Recaudación ▾</span>
  <div class="dd ${enAdministracion ? "on" : ""}">
    <span class="dd-btn">Administración ▾</span>
    <div class="dd-menu">${ADMIN.map(([f, t]) => enlace("admin/" + f, t)).join("")}</div>
  </div>
  <span>Reportes ▾</span>
  <span>CRM ▾</span>
</nav>`;

// Buscador: busca pacientes por nombre o documento y abre su último presupuesto
const inputBuscar = document.getElementById("hdrBuscar");
const escHtml = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const panel = document.createElement("div");
panel.style.cssText = "position:fixed;background:#fff;color:#333;" +
  "border:1px solid #dfe3e8;border-radius:4px;box-shadow:0 4px 10px rgba(0,0,0,.15);z-index:100;" +
  "min-width:340px;max-height:320px;overflow:auto;display:none";
document.body.appendChild(panel);

const mostrarPanel = (html) => {
  const r = inputBuscar.getBoundingClientRect();
  panel.style.top = r.bottom + 2 + "px";
  panel.style.left = r.left + "px";
  panel.style.width = Math.max(r.width, 340) + "px";
  panel.innerHTML = html;
  panel.style.display = "block";
};
const cerrarPanel = () => { panel.style.display = "none"; };

async function buscarPaciente(texto) {
  const palabras = texto.toLowerCase().split(/\s+/).filter(Boolean);
  if (!palabras.length) return;
  const primera = palabras[0].replace(/[,()]/g, "");
  const id = ++solicitud;

  const { data, error } = await supabase.from("pacientes")
    .select("id, nombres, apellidos, numero_documento")
    .or(`nombres.ilike.%${primera}%,apellidos.ilike.%${primera}%,numero_documento.ilike.%${primera}%`)
    .limit(30);
  if (id !== solicitud) return;
  if (error) return mostrarPanel(`<div style="padding:10px;color:#c00">Error: ${escHtml(error.message)}</div>`);

  // Si escribió varias palabras (por ejemplo nombre y apellido), todas deben coincidir
  const lista = (data || []).filter((p) =>
    palabras.every((w) => `${p.nombres} ${p.apellidos} ${p.numero_documento ?? ""}`.toLowerCase().includes(w)));

  if (!lista.length) return mostrarPanel(`<div style="padding:10px">Sin resultados para "${escHtml(texto)}"</div>`);

  mostrarPanel(lista.map((p) =>
    `<a href="${raiz}presupuesto.html?paciente=${p.id}" style="display:block;padding:8px 12px;color:#333;text-decoration:none;border-bottom:1px solid #eee">` +
    `${escHtml(p.nombres)} ${escHtml(p.apellidos)} <span style="color:#888;font-size:12px">${escHtml(p.numero_documento)}</span></a>`
  ).join(""));
}

let temporizador = null;
let solicitud = 0;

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
document.addEventListener("click", (e) => {
  if (e.target !== inputBuscar && !panel.contains(e.target)) cerrarPanel();
});

document.getElementById("hdrSalir").onclick = async () => {
  await supabase.auth.signOut();
  location.href = raiz + "index.html";
};

// Protege la página: si no hay sesión, vuelve al login y muestra el nombre del usuario
(async () => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) { location.href = raiz + "index.html"; return; }
  const { data } = await supabase.from("usuarios")
    .select("nombres").eq("id", session.user.id).maybeSingle();
  document.getElementById("hdrUsuario").textContent =
    (data?.nombres ?? session.user.email).toUpperCase();
})();
