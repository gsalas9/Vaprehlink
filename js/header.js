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
  ["especialidades.html", "Especialidades"],
];

const enAdministracion = ADMIN.some(([f]) => actual === f);
const enlace = (f, texto) =>
  `<a href="${raiz}${f}" class="${actual === f.split("/").pop() ? "on" : ""}">${texto}</a>`;

const css = `
.hdr-top{background:#1b8ccf;color:#fff;height:48px;display:flex;align-items:center;gap:16px;padding:0 16px;font-family:"Segoe UI",Roboto,Arial,sans-serif;font-size:14px}
.hdr-sp{flex:1}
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

