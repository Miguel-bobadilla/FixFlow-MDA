// ============================================================================
// CONFIGURACIÓN DE BASE DE DATOS EN LA NUBE (FIREBASE REALTIME DATABASE)
// ============================================================================
const FIREBASE_DB_URL = "https://fixflow-mda-default-rtdb.firebaseio.com/fixflow.json";

// ============================================================================
// ICONOS VECTORIALES POR TIPO DE EQUIPO (SVG INLINE)
// ============================================================================
function getDeviceIcon(type, size = 20) {
  const icons = {
    Laptop: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>`,
    Smartphone: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
    Consola: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="4"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="15" cy="11" r="1"/><circle cx="17" cy="13" r="1"/></svg>`,
    Pantalla: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    Otro: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`
  };
  return icons[type] || icons.Otro;
}

// ============================================================================
// 1. MODELO INDEPENDIENTE DE LA PLATAFORMA (PIM - DSL JSON)
// ============================================================================
const DEFAULT_PIM = {
  metamodelo: "FixFlowUI-DSL v1.0",
  entidad: "OrdenReparacion",
  atributos: [
    { id: "folio", etiqueta: "Folio", tipo: "identificador", soloLectura: true, roles: ["tablet", "desktop", "mobile"] },
    { id: "cliente", etiqueta: "Nombre del Cliente", tipo: "texto", requerido: true, roles: ["tablet", "desktop", "mobile"] },
    { id: "telefono", etiqueta: "Teléfono (10 dígitos)", tipo: "telefono", requerido: true, roles: ["tablet", "desktop"] },
    { id: "tipoEquipo", etiqueta: "Tipo de Equipo", tipo: "seleccion", opciones: ["Laptop", "Smartphone", "Consola", "Pantalla", "Otro"], requerido: true, roles: ["tablet", "desktop", "mobile"] },
    { id: "marcaModelo", etiqueta: "Marca y Modelo", tipo: "texto", requerido: true, roles: ["tablet", "desktop", "mobile"] },
    { id: "numeroSerie", etiqueta: "Número de Serie", tipo: "texto", requerido: false, roles: ["tablet", "desktop"] },
    { id: "fallaReportada", etiqueta: "Falla Reportada", tipo: "textoLargo", requerido: true, roles: ["tablet", "desktop", "mobile"] },
    { id: "diagnosticoTecnico", etiqueta: "Diagnóstico Técnico", tipo: "textoLargo", requerido: false, roles: ["desktop", "mobile"] },
    { id: "costoEstimado", etiqueta: "Costo Estimado (MXN)", tipo: "moneda", requerido: false, roles: ["desktop", "mobile"] },
    { id: "estado", etiqueta: "Estatus", tipo: "estado", roles: ["tablet", "desktop", "mobile"] }
  ]
};

const DEFAULT_ORDERS = [
  {
    folio: "ORD-1001",
    cliente: "Carlos Hernández López",
    telefono: "2224819023",
    tipoEquipo: "Laptop",
    marcaModelo: "Lenovo ThinkPad T480",
    numeroSerie: "PF19X82L",
    fallaReportada: "No enciende al conectar el cargador; LED parpadea.",
    diagnosticoTecnico: "Corto en circuito de carga USB-C y reemplazo de MOSFET.",
    costoEstimado: 1450,
    estado: "ESPERANDO_APROBACION"
  },
  {
    folio: "ORD-1002",
    cliente: "Mariana Vázquez Soto",
    telefono: "2227104455",
    tipoEquipo: "Consola",
    marcaModelo: "PlayStation 5",
    numeroSerie: "S01-994821",
    fallaReportada: "Se apaga a los 10 minutos de juego por sobrecalentamiento.",
    diagnosticoTecnico: "Mantenimiento preventivo y cambio de metal líquido.",
    costoEstimado: 950,
    estado: "EN_REPARACION"
  },
  {
    folio: "ORD-1003",
    cliente: "Jorge Luis Domínguez",
    telefono: "2213098871",
    tipoEquipo: "Smartphone",
    marcaModelo: "Samsung Galaxy S23",
    numeroSerie: "R5CT9021K",
    fallaReportada: "Puerto de carga flojo, solo carga en cierto ángulo.",
    diagnosticoTecnico: "",
    costoEstimado: 0,
    estado: "RECIBIDO"
  }
];

const ESTADOS_VALIDOS = [
  "RECIBIDO",
  "EN_DIAGNOSTICO",
  "ESPERANDO_APROBACION",
  "EN_REPARACION",
  "ESPERANDO_REFACCION",
  "LISTO_PARA_ENTREGA",
  "ENTREGADO",
  "CANCELADO"
];

const urlParams = new URLSearchParams(window.location.search);
const clientParam = urlParams.get("cliente");
const isExternalClientMode = clientParam !== null;

let currentPIM = structuredClone(DEFAULT_PIM);
let orders = structuredClone(DEFAULT_ORDERS);
let activeContext = isExternalClientMode ? "mobile" : "tablet";
let selectedEquipmentType = "Laptop";
let desktopFilterStatus = "TODOS";
let mobileSearchFolio = isExternalClientMode && clientParam !== "1" ? clientParam : "";
let lastGeneratedOrder = null;

if (isExternalClientMode) {
  document.getElementById("roleTabs").classList.add("hidden");
  document.getElementById("btnToggleEditor").classList.add("hidden");
  document.getElementById("roleIndicator").textContent = "Portal Público de Seguimiento";
}

// ============================================================================
// SINCRONIZACIÓN CON FIREBASE REALTIME DATABASE
// ============================================================================
function setSyncStatus(text) {
  const el = document.getElementById("syncStatus");
  if (el) el.textContent = text;
}

async function saveToCloud() {
  setSyncStatus("Guardando en la nube...");
  try {
    const payload = { pim: currentPIM, orders: orders };
    const res = await fetch(FIREBASE_DB_URL, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Error HTTP " + res.status);
    setSyncStatus("● Conectado en tiempo real");
  } catch (err) {
    setSyncStatus("⚠ Sin conexión a la nube");
  }
}

async function loadFromCloud(isBackgroundPoll = false) {
  const activeTag = document.activeElement ? document.activeElement.tagName : "";
  if (isBackgroundPoll && (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT")) {
    return;
  }

  try {
    const res = await fetch(FIREBASE_DB_URL);
    if (!res.ok) throw new Error("Error de lectura");
    const data = await res.json();

    if (!data || !data.orders) {
      await saveToCloud();
      renderApplication();
      return;
    }

    const prevSnapshot = JSON.stringify({ pim: currentPIM, orders: orders });
    const nextSnapshot = JSON.stringify({ pim: data.pim || DEFAULT_PIM, orders: data.orders });

    if (prevSnapshot !== nextSnapshot || !isBackgroundPoll) {
      currentPIM = data.pim || structuredClone(DEFAULT_PIM);
      orders = Array.isArray(data.orders) ? data.orders : Object.values(data.orders);
      renderApplication();
    }
    setSyncStatus("● Conectado en tiempo real");
  } catch (err) {
    setSyncStatus("⚠ Modo sin conexión");
    if (!isBackgroundPoll) renderApplication();
  }
}

function getClientShareUrl(folio) {
  const baseUrl = window.location.origin + window.location.pathname;
  return `${baseUrl}?cliente=${encodeURIComponent(folio)}`;
}

// ============================================================================
// 2. TRANSFORMACIÓN M2M (PIM -> PSM)
// ============================================================================
function transformPIMtoPSM(pim, context) {
  const visibleAttributes = pim.atributos.filter(attr => attr.roles.includes(context));

  if (context === "tablet") {
    return {
      formAttributes: visibleAttributes.filter(
        a => !a.soloLectura && a.id !== "diagnosticoTecnico" && a.id !== "costoEstimado" && a.id !== "estado"
      )
    };
  }

  if (context === "desktop") {
    return { columns: visibleAttributes };
  }

  return { cardAttributes: visibleAttributes };
}

// ============================================================================
// 3. TRANSFORMACIÓN M2T (PSM -> INTERFAZ HTML)
// ============================================================================
function renderApplication() {
  const canvas = document.getElementById("appCanvas");
  const psm = transformPIMtoPSM(currentPIM, activeContext);

  document.body.classList.remove("ctx-tablet", "ctx-desktop", "ctx-mobile");
  document.body.classList.add(`ctx-${activeContext}`);

  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.context === activeContext);
  });

  if (activeContext === "tablet") {
    canvas.innerHTML = generateTabletHTML(psm);
    bindTabletEvents(psm);
  } else if (activeContext === "desktop") {
    canvas.innerHTML = generateDesktopHTML(psm);
    bindDesktopEvents();
  } else {
    canvas.innerHTML = generateMobileHTML(psm);
    bindMobileEvents();
  }
}

function generateTabletHTML(psm) {
  const fieldsHTML = psm.formAttributes.map(attr => {
    if (attr.tipo === "seleccion") {
      const tiles = (attr.opciones || []).map(op =>
        `<button type="button" class="device-tile ${selectedEquipmentType === op ? "active" : ""}" data-option="${op}">
          ${getDeviceIcon(op, 22)}
          <span>${op}</span>
        </button>`
      ).join("");
      return `
        <div class="form-field full-width">
          <label>${attr.etiqueta} ${attr.requerido ? "*" : ""}</label>
          <div class="device-grid">${tiles}</div>
        </div>`;
    }
    if (attr.tipo === "textoLargo") {
      return `
        <div class="form-field full-width">
          <label for="fld_${attr.id}">${attr.etiqueta} ${attr.requerido ? "*" : ""}</label>
          <textarea id="fld_${attr.id}" rows="2" placeholder="Describa síntomas, golpes visibles o accesorios incluidos..." ${attr.requerido ? "required" : ""}></textarea>
        </div>`;
    }
    const inputType = attr.tipo === "telefono" ? "tel" : (attr.tipo === "moneda" ? "number" : "text");
    return `
      <div class="form-field">
        <label for="fld_${attr.id}">${attr.etiqueta} ${attr.requerido ? "*" : ""}</label>
        <input id="fld_${attr.id}" type="${inputType}" ${attr.requerido ? "required" : ""} />
      </div>`;
  }).join("");

  let qrSection = "";
  if (lastGeneratedOrder) {
    const shareUrl = getClientShareUrl(lastGeneratedOrder.folio);
    const qrApi = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(shareUrl)}`;
    qrSection = `
      <div class="ticket-qr-box">
        <img src="${qrApi}" alt="Código QR ${lastGeneratedOrder.folio}" />
        <div class="ticket-qr-info">
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <span class="folio-tag">${lastGeneratedOrder.folio}</span>
            <strong>Pase Digital de Seguimiento</strong>
          </div>
          <p style="font-size: 0.85rem; color: var(--text-muted);">Entregue este código QR o enlace directo al cliente para revisar su diagnóstico y aprobar su presupuesto:</p>
          <span class="qr-url-preview">${shareUrl}</span>
          <div>
            <button type="button" class="btn-outline btn-copy-link" data-url="${shareUrl}">Copiar Enlace para Cliente</button>
          </div>
        </div>
      </div>`;
  }

  const recentList = orders.slice(0, 4).map(o => {
    const shareUrl = getClientShareUrl(o.folio);
    return `
      <div class="recent-item">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.6rem;">
          <span class="folio-tag">${o.folio}</span>
          <strong>${o.cliente}</strong>
          <span class="equip-chip">${getDeviceIcon(o.tipoEquipo, 15)} ${o.marcaModelo}</span>
        </div>
        <div style="display:flex; align-items:center; gap:0.55rem;">
          <span class="status-badge status-${o.estado}">${o.estado.replaceAll("_", " ")}</span>
          <button type="button" class="btn-outline btn-copy-link" data-url="${shareUrl}">Link Cliente</button>
        </div>
      </div>`;
  }).join("");

  return `
    <div class="hero-banner">
      <div>
        <h2>Recepción de Equipo</h2>
        <p>Capture los datos de ingreso para generar folio y pase QR de seguimiento.</p>
      </div>
      <div class="hero-emblem" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
          <rect x="9" y="3" width="6" height="4" rx="1"/>
          <path d="m9 14 2 2 4-4"/>
        </svg>
      </div>
    </div>
    ${qrSection}
    <form id="tabletOrderForm" class="form-grid">
      ${fieldsHTML}
      <div class="privacy-box">
        <input type="checkbox" id="chkPrivacy" />
        <label for="chkPrivacy" style="font-weight:500;">
          El cliente leyó y acepta el <button type="button" id="btnOpenPrivacy" class="link-btn">Aviso de Privacidad y Términos de Resguardo</button>.
        </label>
      </div>
      <div class="form-field full-width">
        <button type="submit" id="btnSubmitOrder" class="btn-primary" disabled>Registrar Orden de Servicio</button>
      </div>
    </form>
    <div class="recent-section">
      <h3>Órdenes recientes en mostrador</h3>
      ${recentList}
    </div>
  `;
}

function bindTabletEvents(psm) {
  document.querySelectorAll(".device-tile").forEach(btn => {
    btn.addEventListener("click", () => {
      selectedEquipmentType = btn.dataset.option;
      document.querySelectorAll(".device-tile").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  document.querySelectorAll(".btn-copy-link").forEach(btn => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.url);
        const orig = btn.textContent;
        btn.textContent = "✓ Copiado";
        setTimeout(() => { btn.textContent = orig; }, 2000);
      } catch {
        prompt("Copie este enlace para enviarlo al cliente:", btn.dataset.url);
      }
    });
  });

  const chk = document.getElementById("chkPrivacy");
  const btnSubmit = document.getElementById("btnSubmitOrder");
  chk.addEventListener("change", () => {
    btnSubmit.disabled = !chk.checked;
  });

  document.getElementById("btnOpenPrivacy").addEventListener("click", () => {
    document.getElementById("privacyModal").classList.remove("hidden");
  });

  document.getElementById("tabletOrderForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const nextNum = 1001 + orders.length;
    const newOrder = {
      folio: `ORD-${nextNum}`,
      diagnosticoTecnico: "",
      costoEstimado: 0,
      estado: "RECIBIDO"
    };

    psm.formAttributes.forEach(attr => {
      if (attr.tipo === "seleccion") {
        newOrder[attr.id] = selectedEquipmentType;
      } else {
        const el = document.getElementById(`fld_${attr.id}`);
        newOrder[attr.id] = el ? el.value.trim() : "";
      }
    });

    orders.unshift(newOrder);
    lastGeneratedOrder = newOrder;
    renderApplication();
    await saveToCloud();
  });
}

function generateDesktopHTML(psm) {
  const countTotal = orders.length;
  const countPending = orders.filter(o => o.estado === "ESPERANDO_APROBACION").length;
  const countRepair = orders.filter(o => o.estado === "EN_REPARACION").length;
  const countReady = orders.filter(o => o.estado === "LISTO_PARA_ENTREGA").length;

  const filtered = desktopFilterStatus === "TODOS"
    ? orders
    : orders.filter(o => o.estado === desktopFilterStatus);

  const filterOptions = ["TODOS", ...ESTADOS_VALIDOS].map(st =>
    `<option value="${st}" ${desktopFilterStatus === st ? "selected" : ""}>${st.replaceAll("_", " ")}</option>`
  ).join("");

  const headers = psm.columns.map(col => `<th>${col.etiqueta}</th>`).join("") + `<th>Acción</th>`;

  const rows = filtered.map(order => {
    const cells = psm.columns.map(col => {
      const val = order[col.id] ?? "";
      if (col.id === "folio") {
        return `<td><span class="folio-tag">${val}</span></td>`;
      }
      if (col.id === "tipoEquipo") {
        return `<td><span class="equip-chip">${getDeviceIcon(val, 16)} ${val}</span></td>`;
      }
      if (col.id === "diagnosticoTecnico") {
        return `<td><textarea id="diag_${order.folio}" rows="2" style="width:190px; font-size:0.82rem;">${val}</textarea></td>`;
      }
      if (col.id === "costoEstimado") {
        return `<td><input id="cost_${order.folio}" type="number" min="0" step="50" value="${val}" style="width:95px; font-family:'JetBrains Mono',monospace;" /></td>`;
      }
      if (col.id === "estado") {
        const opts = ESTADOS_VALIDOS.map(st =>
          `<option value="${st}" ${order.estado === st ? "selected" : ""}>${st.replaceAll("_", " ")}</option>`
        ).join("");
        return `<td><select id="stat_${order.folio}" style="font-size:0.8rem;">${opts}</select></td>`;
      }
      return `<td>${val}</td>`;
    }).join("");

    return `
      <tr>
        ${cells}
        <td>
          <button type="button" class="btn-primary btn-save-tech" data-folio="${order.folio}" style="min-height:36px; padding:0.35rem 0.85rem; font-size:0.82rem;">
            Guardar
          </button>
        </td>
      </tr>`;
  }).join("");

  return `
    <div class="hero-banner">
      <div>
        <h2>Control de Reparaciones en Taller</h2>
        <p>Gestione diagnósticos técnicos, presupuestos y avance operativo de cada equipo.</p>
      </div>
      <div class="hero-emblem" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
        </svg>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card"><span>Total Órdenes</span><strong>${countTotal}</strong></div>
      <div class="kpi-card accent"><span>Por Aprobar</span><strong>${countPending}</strong></div>
      <div class="kpi-card"><span>En Reparación</span><strong>${countRepair}</strong></div>
      <div class="kpi-card accent"><span>Listos Entrega</span><strong>${countReady}</strong></div>
    </div>

    <div class="desktop-toolbar">
      <span style="font-size:0.86rem; color:var(--text-muted);">Mostrando <strong>${filtered.length}</strong> orden(es)</span>
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <label for="filterDesktop">Filtrar estatus:</label>
        <select id="filterDesktop">${filterOptions}</select>
      </div>
    </div>

    <div class="table-wrapper">
      <table>
        <thead><tr>${headers}</tr></thead>
        <tbody>${rows || '<tr><td colspan="12" style="text-align:center; padding:1.5rem; color:var(--text-muted);">No hay órdenes registradas en este estatus.</td></tr>'}</tbody>
      </table>
    </div>
  `;
}

function bindDesktopEvents() {
  document.getElementById("filterDesktop").addEventListener("change", (e) => {
    desktopFilterStatus = e.target.value;
    renderApplication();
  });

  document.querySelectorAll(".btn-save-tech").forEach(btn => {
    btn.addEventListener("click", async () => {
      const folio = btn.dataset.folio;
      const order = orders.find(o => o.folio === folio);
      if (!order) return;

      const diagEl = document.getElementById(`diag_${folio}`);
      const costEl = document.getElementById(`cost_${folio}`);
      const statEl = document.getElementById(`stat_${folio}`);

      if (diagEl) order.diagnosticoTecnico = diagEl.value.trim();
      if (costEl) order.costoEstimado = Number(costEl.value) || 0;
      if (statEl) {
        const nextStatus = statEl.value;
        if (nextStatus === "EN_REPARACION" && order.costoEstimado <= 0) {
          alert("Debe capturar un diagnóstico y un costo mayor a $0 antes de iniciar la reparación.");
          return;
        }
        order.estado = nextStatus;
      }

      renderApplication();
      await saveToCloud();
    });
  });
}

function getProgressStepperHTML(status) {
  if (status === "CANCELADO") {
    return `<div style="font-size:0.78rem; font-weight:700; color:var(--danger); padding:0.35rem 0;">✕ Orden cancelada por el cliente — disponible para recolección en mostrador.</div>`;
  }
  const steps = ["Recibido", "Revisión", "Aprobación", "Taller", "Listo"];
  const mapIndex = {
    RECIBIDO: 0,
    EN_DIAGNOSTICO: 1,
    ESPERANDO_APROBACION: 2,
    EN_REPARACION: 3,
    ESPERANDO_REFACCION: 3,
    LISTO_PARA_ENTREGA: 4,
    ENTREGADO: 4
  };
  const currentIdx = mapIndex[status] ?? 0;

  const bars = steps.map((label, idx) => {
    const cls = idx < currentIdx ? "done" : (idx === currentIdx ? "current" : "");
    return `
      <div class="step-bar ${cls}">
        <div class="step-line"></div>
        <span class="step-label">${label}</span>
      </div>`;
  }).join("");

  return `<div class="progress-track">${bars}</div>`;
}

function generateMobileHTML(psm) {
  const filtered = mobileSearchFolio.trim()
    ? orders.filter(o => o.folio.toLowerCase().includes(mobileSearchFolio.trim().toLowerCase()))
    : orders;

  const cards = filtered.map(order => {
    const details = psm.cardAttributes
      .filter(a => a.id !== "folio" && a.id !== "estado")
      .map(a => {
        let val = order[a.id];
        if (a.id === "tipoEquipo") {
          val = `<span class="equip-chip" style="color:var(--text-main);">${getDeviceIcon(val, 16)} ${val}</span>`;
        } else if (a.tipo === "moneda") {
          val = val > 0
            ? `<strong style="font-family:'JetBrains Mono',monospace; font-size:1.1rem; color:var(--primary);">$${Number(val).toFixed(2)} MXN</strong>`
            : "Pendiente de cotización";
        }
        if (!val) val = "En revisión técnica";
        return `
          <div class="card-detail-row">
            <span class="detail-label">${a.etiqueta}</span>
            <span>${val}</span>
          </div>`;
      }).join("");

    const approvalControls = order.estado === "ESPERANDO_APROBACION"
      ? `
        <div class="card-actions">
          <button type="button" class="btn-success btn-approve" data-folio="${order.folio}">✓ Aprobar</button>
          <button type="button" class="btn-danger btn-reject" data-folio="${order.folio}">✕ Rechazar</button>
        </div>`
      : "";

    return `
      <article class="order-card">
        <div class="card-header">
          <span class="folio-tag">${order.folio}</span>
          <span class="status-badge status-${order.estado}">${order.estado.replaceAll("_", " ")}</span>
        </div>
        ${getProgressStepperHTML(order.estado)}
        ${details}
        ${approvalControls}
      </article>`;
  }).join("");

  return `
    <div class="hero-banner">
      <div>
        <h2>Seguimiento de Servicio</h2>
        <p>Consulte el avance de su equipo y autorice su presupuesto.</p>
      </div>
      <div class="hero-emblem" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
          <polyline points="22 4 12 14.01 9 11.01"/>
        </svg>
      </div>
    </div>
    <div class="form-field">
      <label for="searchFolioMobile">Folio de servicio:</label>
      <input id="searchFolioMobile" type="text" placeholder="Ej. ORD-1001" value="${mobileSearchFolio}" />
    </div>
    <div class="mobile-cards">
      ${cards || '<p style="color:var(--text-muted); text-align:center; padding:1rem;">No se encontró ninguna orden con ese folio.</p>'}
    </div>
  `;
}

function bindMobileEvents() {
  const searchInput = document.getElementById("searchFolioMobile");
  searchInput.addEventListener("input", (e) => {
    mobileSearchFolio = e.target.value;
    renderApplication();
    const refocus = document.getElementById("searchFolioMobile");
    refocus.focus();
    refocus.setSelectionRange(refocus.value.length, refocus.value.length);
  });

  document.querySelectorAll(".btn-approve").forEach(btn => {
    btn.addEventListener("click", async () => {
      const order = orders.find(o => o.folio === btn.dataset.folio);
      if (order) {
        order.estado = "EN_REPARACION";
        renderApplication();
        await saveToCloud();
        alert(`Presupuesto de ${order.folio} aprobado. Nuestro equipo técnico iniciará la reparación.`);
      }
    });
  });

  document.querySelectorAll(".btn-reject").forEach(btn => {
    btn.addEventListener("click", async () => {
      const order = orders.find(o => o.folio === btn.dataset.folio);
      if (order) {
        order.estado = "CANCELADO";
        renderApplication();
        await saveToCloud();
        alert(`Presupuesto de ${order.folio} rechazado. Puede recoger su equipo en mostrador.`);
      }
    });
  });
}

// ============================================================================
// 4. NAVEGACIÓN Y CONFIGURACIÓN
// ============================================================================
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    if (isExternalClientMode) return;
    activeContext = btn.dataset.context;
    renderApplication();
  });
});

document.getElementById("a11yToggle").addEventListener("change", (e) => {
  document.body.classList.toggle("high-contrast", e.target.checked);
  renderApplication();
});

document.getElementById("btnToggleEditor").addEventListener("click", () => {
  if (isExternalClientMode) return;
  const panel = document.getElementById("runtimePanel");
  panel.classList.toggle("hidden");
  document.getElementById("pimEditor").value = JSON.stringify(currentPIM, null, 2);
});

document.getElementById("btnCloseEditor").addEventListener("click", () => {
  document.getElementById("runtimePanel").classList.add("hidden");
});

document.getElementById("btnApplyPim").addEventListener("click", async () => {
  const errBox = document.getElementById("pimError");
  try {
    const parsed = JSON.parse(document.getElementById("pimEditor").value);
    if (!parsed.atributos || !Array.isArray(parsed.atributos)) {
      throw new Error("El esquema debe contener un arreglo válido llamado 'atributos'.");
    }
    currentPIM = parsed;
    errBox.classList.add("hidden");
    renderApplication();
    await saveToCloud();
  } catch (err) {
    errBox.textContent = `Error en configuración: ${err.message}`;
    errBox.classList.remove("hidden");
  }
});

document.getElementById("btnResetAll").addEventListener("click", async () => {
  currentPIM = structuredClone(DEFAULT_PIM);
  orders = structuredClone(DEFAULT_ORDERS);
  lastGeneratedOrder = null;
  document.getElementById("pimEditor").value = JSON.stringify(currentPIM, null, 2);
  renderApplication();
  await saveToCloud();
});

document.getElementById("btnClosePrivacy").addEventListener("click", () => {
  document.getElementById("privacyModal").classList.add("hidden");
});

// ARRANQUE INICIAL Y SONDEO EN VIVO CADA 3.5 SEGUNDOS
loadFromCloud(false);
setInterval(() => loadFromCloud(true), 3500);