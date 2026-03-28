import { loadData } from "./api.js";
import { calcularRuta } from "./calculations.js";
import { saveFavorite } from "./storage.js";

let rutas = [];
let condiciones = [];
let idioma = "es";
let textos = {};
let modoAhorro = false;
let darkMode = false;

async function init() {
  try {
    // 📦 Cargar datos
rutas = await loadData("data/rutas.json");
condiciones = await loadData("data/condiciones.json");
textos = await loadData("data/i18n.json");

    mostrarAlertas(condiciones);
    aplicarIdioma();

    // 🌙 Restaurar modo oscuro
    const savedDark = localStorage.getItem("darkMode");
    if (savedDark === "true") {
      darkMode = true;
      document.body.classList.add("dark");
      actualizarBotonDark();
    }

    // 🎯 Eventos (PROTEGIDOS)
    const form = document.getElementById("routeForm");
    const ahorroBtn = document.getElementById("saveModeBtn");
    const langBtn = document.getElementById("langBtn");
    const darkBtn = document.getElementById("darkModeBtn");

    if (form) form.addEventListener("submit", handleSearch);
    if (ahorroBtn) ahorroBtn.addEventListener("click", toggleAhorro);
    if (langBtn) langBtn.addEventListener("click", cambiarIdioma);
    if (darkBtn) darkBtn.addEventListener("click", toggleDarkMode);

    // 📱 Service Worker (opcional)
    if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("service-worker.js");
    }

  } catch (error) {
    console.error("Error cargando datos:", error);
  }
}


// 🔍 Buscar rutas
function handleSearch(e) {
  e.preventDefault();

  const origen = document.getElementById("origen").value;
  const destino = document.getElementById("destino").value;

  function limpiarTexto(texto) {
    return texto.toLowerCase().replace(/\s+/g, "").trim();
  }

  let resultados = rutas
    .filter(r =>
      limpiarTexto(r.origen).includes(limpiarTexto(origen)) &&
      limpiarTexto(r.destino).includes(limpiarTexto(destino))
    )
    .map(r => {
      const calc = calcularRuta(r, condiciones);
      return { ...r, ...calc };
    });

  resultados.sort((a, b) => a.tiempo - b.tiempo);

  renderResultados(resultados);
}



// 🎯 Render resultados
function renderResultados(rutas) {
  const container = document.getElementById("results");

  if (!container) return;

if (rutas.length === 0) {
  container.innerHTML = `
    <p>No hay rutas disponibles</p>
    <small>Ejemplo: "villa mella → gazcue"</small>
  `;
  return;
}

  container.innerHTML = rutas.map((r, i) => `
    <div class="route-card">
      <p><strong>Tiempo:</strong> ${r.tiempo} min</p>
      <p><strong>Costo:</strong> RD$${r.costo}</p>
      <p><strong>Transbordos:</strong> ${r.transbordos}</p>
      <button class="saveBtn">Guardar</button>
    </div>
  `).join("");

  // Eventos de guardar
  document.querySelectorAll(".saveBtn").forEach((btn, i) => {
    btn.addEventListener("click", () => {
      saveFavorite(rutas[i]);
      alert("Ruta guardada");
    });
  });
}

// ⚠️ Alertas
function mostrarAlertas(condiciones) {
  const container = document.getElementById("alerts");
  if (!container) return;

  container.innerHTML = condiciones.map(c =>
    `<p>⚠ ${c.tipo} está afectando las rutas</p>`
  ).join("");
}

// ⚡ Modo ahorro
function toggleAhorro() {
  modoAhorro = !modoAhorro;
  document.body.classList.toggle("ahorro", modoAhorro);
}

// 🌍 Idioma
function aplicarIdioma() {
  if (!textos[idioma]) return;

  document.querySelector("label[for='origen']").textContent = textos[idioma].origen;
  document.querySelector("label[for='destino']").textContent = textos[idioma].destino;
  document.querySelector("button[type='submit']").textContent = textos[idioma].buscar;
}

function cambiarIdioma() {
  idioma = idioma === "es" ? "en" : "es";
  aplicarIdioma();
}

// 🌙 Modo oscuro
function toggleDarkMode() {
  darkMode = !darkMode;

  document.body.classList.toggle("dark", darkMode);
  actualizarBotonDark();

  localStorage.setItem("darkMode", darkMode);
}

function actualizarBotonDark() {
  const btn = document.getElementById("darkModeBtn");
  if (!btn) return;

  btn.textContent = darkMode
    ? "☀️ Modo Claro"
    : "🌙 Modo Oscuro";
}

// 🚀 Inicializar cuando cargue el DOM
document.addEventListener("DOMContentLoaded", init);