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

let currentPIM = JSON.parse(localStorage.getItem("fixflow_pim")) || structuredClone(DEFAULT_PIM);
let orders = JSON.parse(localStorage.getItem("fixflow_orders")) || structuredClone(DEFAULT_ORDERS);
let activeContext = "tablet";
let selectedEquipmentType = "Laptop";
let desktopFilterStatus = "TODOS";
let mobileSearchFolio = "";

function saveState() {
  localStorage.setItem("fixflow_pim", JSON.stringify(currentPIM));
  localStorage.setItem("fixflow_orders", JSON.stringify(orders));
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
    return {
      columns: visibleAttributes
    };
  }

  return {
    cardAttributes: visibleAttributes
  };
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
      const pills = (attr.opciones || []).map(op =>
        `<button type="button" class="pill-btn ${selectedEquipmentType === op ? "active" : ""}" data-option="${op}">${op}</button>`
      ).join("");
      return `
        <div class="form-field full-width">
          <label>${attr.etiqueta} ${attr.requerido ? "*" : ""}</label>
          <div class="pill-group">${pills}</div>
        </div>`;
    }
    if (attr.tipo === "textoLargo") {
      return `
        <div class="form-field full-width">
          <label for="fld_${attr.id}">${attr.etiqueta} ${attr.requerido ? "*" : ""}</label>
          <textarea id="fld_${attr.id}" rows="2" ${attr.requerido ? "required" : ""}></textarea>
        </div>`;
    }
    const inputType = attr.tipo === "telefono" ? "tel" : (attr.tipo === "moneda" ? "number" : "text");
    return `
      <div class="form-field">
        <label for="fld_${attr.id}">${attr.etiqueta} ${attr.requerido ? "*" : ""}</label>
        <input id="fld_${attr.id}" type="${inputType}" ${attr.requerido ? "required" : ""} />
      </div>`;
  }).join("");

  const recentList = orders.slice(0, 3).map(o =>
    `<li><strong>${o.folio}</strong> — ${o.cliente} (${o.tipoEquipo} ${o.marcaModelo}) • <span class="status-badge">${o.estado}</span></li>`
  ).join("");

  return `
    <h2>Recepción de Equipo</h2>
    <p style="color: var(--text-muted); font-size: 0.92rem;">Capture los datos del cliente y la falla reportada para generar su folio de servicio.</p>
    <form id="tabletOrderForm" class="form-grid">
      ${fieldsHTML}
      <div class="privacy-box">
        <input type="checkbox" id="chkPrivacy" />
        <label for="chkPrivacy">
          El cliente leyó y acepta el <button type="button" id="btnOpenPrivacy" class="link-btn">Aviso de Privacidad y Términos de Resguardo</button>.
        </label>
      </div>
      <div class="form-field full-width">
        <button type="submit" id="btnSubmitOrder" class="btn-primary" disabled>Registrar Orden de Servicio</button>
      </div>
    </form>
    <hr style="margin: 1.5rem 0; border-color: var(--border);" />
    <h3>Órdenes recientes en mostrador</h3>
    <ul style="margin-top: 0.6rem; padding-left: 1.2rem; display: flex; flex-direction: column; gap: 0.45rem;">
      ${recentList}
    </ul>
  `;
}

function bindTabletEvents(psm) {
  document.querySelectorAll(".pill-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      selectedEquipmentType = btn.dataset.option;
      document.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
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

  document.getElementById("tabletOrderForm").addEventListener("submit", (e) => {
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
    saveState();
    alert(`Orden registrada correctamente.\nFolio asignado: ${newOrder.folio}`);
    renderApplication();
  });
}

function generateDesktopHTML(psm) {
  const filtered = desktopFilterStatus === "TODOS"
    ? orders
    : orders.filter(o => o.estado === desktopFilterStatus);

  const filterOptions = ["TODOS", ...ESTADOS_VALIDOS].map(st =>
    `<option value="${st}" ${desktopFilterStatus === st ? "selected" : ""}>${st}</option>`
  ).join("");

  const headers = psm.columns.map(col => `<th>${col.etiqueta}</th>`).join("") + `<th>Acción</th>`;

  const rows = filtered.map(order => {
    const cells = psm.columns.map(col => {
      const val = order[col.id] ?? "";
      if (col.id === "diagnosticoTecnico") {
        return `<td><textarea id="diag_${order.folio}" rows="2" style="width:185px; font-size:0.82rem;">${val}</textarea></td>`;
      }
      if (col.id === "costoEstimado") {
        return `<td><input id="cost_${order.folio}" type="number" min="0" step="50" value="${val}" style="width:95px;" /></td>`;
      }
      if (col.id === "estado") {
        const opts = ESTADOS_VALIDOS.map(st =>
          `<option value="${st}" ${order.estado === st ? "selected" : ""}>${st}</option>`
        ).join("");
        return `<td><select id="stat_${order.folio}" style="font-size:0.82rem;">${opts}</select></td>`;
      }
      return `<td>${val}</td>`;
    }).join("");

    return `
      <tr>
        ${cells}
        <td>
          <button type="button" class="btn-primary btn-save-tech" data-folio="${order.folio}" style="min-height:36px; padding:0.35rem 0.75rem; font-size:0.82rem;">
            Guardar
          </button>
        </td>
      </tr>`;
  }).join("");

  return `
    <h2>Control de Reparaciones en Taller</h2>
    <div class="desktop-toolbar">
      <p style="color: var(--text-muted); font-size: 0.92rem;">Actualice diagnósticos técnicos, presupuestos y avance de cada equipo.</p>
      <div>
        <label for="filterDesktop">Filtrar por estatus: </label>
        <select id="filterDesktop">${filterOptions}</select>
      </div>
    </div>
    <div class="table-wrapper">
      <table>
        <thead><tr>${headers}</tr></thead>
        <tbody>${rows || '<tr><td colspan="12">No hay órdenes registradas en este estatus.</td></tr>'}</tbody>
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
    btn.addEventListener("click", () => {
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

      saveState();
      alert(`Cambios guardados para la orden ${folio}.`);
      renderApplication();
    });
  });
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
        if (a.tipo === "moneda") val = val > 0 ? `$${Number(val).toFixed(2)} MXN` : "Pendiente de cotización";
        if (!val) val = "En revisión técnica";
        return `<p><strong>${a.etiqueta}:</strong> ${val}</p>`;
      }).join("");

    const approvalControls = order.estado === "ESPERANDO_APROBACION"
      ? `
        <div class="card-actions">
          <button type="button" class="btn-success btn-approve" data-folio="${order.folio}">✓ Aprobar Presupuesto</button>
          <button type="button" class="btn-danger btn-reject" data-folio="${order.folio}">✕ Rechazar</button>
        </div>`
      : "";

    return `
      <article class="order-card">
        <div class="card-header">
          <strong>${order.folio}</strong>
          <span class="status-badge">${order.estado}</span>
        </div>
        ${details}
        ${approvalControls}
      </article>`;
  }).join("");

  return `
    <h2>Seguimiento de Reparación</h2>
    <p style="color: var(--text-muted); font-size: 0.92rem;">Consulte el estado de su equipo y autorice su presupuesto de reparación.</p>
    <div class="form-field" style="margin-top: 0.9rem;">
      <label for="searchFolioMobile">Buscar por número de folio:</label>
      <input id="searchFolioMobile" type="text" placeholder="Ej. ORD-1001" value="${mobileSearchFolio}" />
    </div>
    <div class="mobile-cards">
      ${cards || "<p>No se encontró ninguna orden con ese folio.</p>"}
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
    btn.addEventListener("click", () => {
      const order = orders.find(o => o.folio === btn.dataset.folio);
      if (order) {
        order.estado = "EN_REPARACION";
        saveState();
        alert(`Presupuesto de ${order.folio} aprobado. Nuestro equipo técnico iniciará la reparación.`);
        renderApplication();
      }
    });
  });

  document.querySelectorAll(".btn-reject").forEach(btn => {
    btn.addEventListener("click", () => {
      const order = orders.find(o => o.folio === btn.dataset.folio);
      if (order) {
        order.estado = "CANCELADO";
        saveState();
        alert(`Presupuesto de ${order.folio} rechazado. Puede recoger su equipo en mostrador.`);
        renderApplication();
      }
    });
  });
}

// ============================================================================
// 4. NAVEGACIÓN Y CONFIGURACIÓN
// ============================================================================
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    activeContext = btn.dataset.context;
    renderApplication();
  });
});

document.getElementById("a11yToggle").addEventListener("change", (e) => {
  document.body.classList.toggle("high-contrast", e.target.checked);
  renderApplication();
});

document.getElementById("btnToggleEditor").addEventListener("click", () => {
  const panel = document.getElementById("runtimePanel");
  panel.classList.toggle("hidden");
  document.getElementById("pimEditor").value = JSON.stringify(currentPIM, null, 2);
});

document.getElementById("btnCloseEditor").addEventListener("click", () => {
  document.getElementById("runtimePanel").classList.add("hidden");
});

document.getElementById("btnApplyPim").addEventListener("click", () => {
  const errBox = document.getElementById("pimError");
  try {
    const parsed = JSON.parse(document.getElementById("pimEditor").value);
    if (!parsed.atributos || !Array.isArray(parsed.atributos)) {
      throw new Error("El esquema debe contener un arreglo válido llamado 'atributos'.");
    }
    currentPIM = parsed;
    saveState();
    errBox.classList.add("hidden");
    renderApplication();
  } catch (err) {
    errBox.textContent = `Error en configuración: ${err.message}`;
    errBox.classList.remove("hidden");
  }
});

document.getElementById("btnResetAll").addEventListener("click", () => {
  localStorage.removeItem("fixflow_pim");
  localStorage.removeItem("fixflow_orders");
  currentPIM = structuredClone(DEFAULT_PIM);
  orders = structuredClone(DEFAULT_ORDERS);
  document.getElementById("pimEditor").value = JSON.stringify(currentPIM, null, 2);
  renderApplication();
});

document.getElementById("btnClosePrivacy").addEventListener("click", () => {
  document.getElementById("privacyModal").classList.add("hidden");
});

renderApplication();