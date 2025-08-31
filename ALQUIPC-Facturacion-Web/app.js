/* ALQUIPC - Cálculo de facturación (HTML/CSS/JS)
   Reglas:
   - $35.000 por equipo/día (equipos >= 2)
   - Opción: ciudad (0%), fuera (+5%), establecimiento (-5%)
   - Días adicionales: -2% sobre el valor de esos días
   Calidad (McCall): ver README.md para mapeo de factores
*/

const CONFIG = Object.freeze({
  PRICE_PER_DAY: 35000,
  MIN_EQUIP: 2,
  SURCHARGE_OUTSIDE: 0.05,
  DISCOUNT_IN_STORE: 0.05,
  DISCOUNT_EXTRA_DAY: 0.02
});

/** Utilidades **/
const $ = (q) => document.querySelector(q);
const fmtCOP = (n) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
const todayISO = () => new Date().toISOString().slice(0,10);

function genClientId() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,'0');
  const dd = String(d.getDate()).padStart(2,'0');
  const rnd = Math.floor(Math.random()*9000)+1000;
  return `ALQ-${y}${m}${dd}-${rnd}`;
}

/** Núcleo de cálculo: puro y testeable */
function calcularFactura({ equipos, diasIniciales, diasAdicionales, opcion }){
  if(!Number.isInteger(equipos) || equipos < CONFIG.MIN_EQUIP) {
    throw new Error(`El mínimo de equipos es ${CONFIG.MIN_EQUIP}.`);
  }
  if(!Number.isInteger(diasIniciales) || diasIniciales < 1) {
    throw new Error("Los días iniciales deben ser un entero ≥ 1.");
  }
  if(!Number.isInteger(diasAdicionales) || diasAdicionales < 0) {
    throw new Error("Los días adicionales deben ser un entero ≥ 0.");
  }
  if(!['ciudad','fuera','establecimiento'].includes(opcion)){
    throw new Error("Opción de alquiler inválida.");
  }

  const tarifa = CONFIG.PRICE_PER_DAY;
  const baseInicial = equipos * tarifa * diasIniciales;

  let factorUbicacion = 1;
  let etiquetaUbicacion = "Dentro de la ciudad";
  let notaUbicacion = "Sin recargos ni descuentos de ubicación.";

  if(opcion === 'fuera'){
    factorUbicacion = 1 + CONFIG.SURCHARGE_OUTSIDE;
    etiquetaUbicacion = "Fuera de la ciudad";
    notaUbicacion = `Incremento del ${(CONFIG.SURCHARGE_OUTSIDE*100).toFixed(0)}% por servicio de domicilio.`;
  } else if(opcion === 'establecimiento'){
    factorUbicacion = 1 - CONFIG.DISCOUNT_IN_STORE;
    etiquetaUbicacion = "Dentro del establecimiento";
    notaUbicacion = `Descuento del ${(CONFIG.DISCOUNT_IN_STORE*100).toFixed(0)}% por realizarse en el establecimiento.`;
  }

  const subtotalInicial = Math.round(baseInicial * factorUbicacion);

  // Días adicionales con descuento aplicado solo a esos días
  const baseAdicional = equipos * tarifa * diasAdicionales;
  const subtotalAdicional = Math.round(baseAdicional * (1 - CONFIG.DISCOUNT_EXTRA_DAY));

  const total = subtotalInicial + subtotalAdicional;

  return {
    equipos, diasIniciales, diasAdicionales,
    opcion, etiquetaUbicacion, notaUbicacion,
    tarifa,
    baseInicial, factorUbicacion, subtotalInicial,
    baseAdicional, descuentoExtra: CONFIG.DISCOUNT_EXTRA_DAY, subtotalAdicional,
    total,
  };
}

/** Render de resultados */
function renderResultado(idCliente, data){
  const cont = $("#resultado");
  const lines = [
    ['ID Cliente', idCliente],
    ['Fecha', todayISO()],
    ['Opción de alquiler', `${data.etiquetaUbicacion} <span class="badge">${data.notaUbicacion}</span>`],
    ['Equipos alquilados', data.equipos],
    ['Días iniciales', data.diasIniciales],
    ['Días adicionales', data.diasAdicionales],
    ['Tarifa base por equipo/día', fmtCOP(data.tarifa)],
    ['Base inicial', fmtCOP(data.baseInicial)],
    ['Ajuste por ubicación', (data.factorUbicacion*100).toFixed(0)+'%'],
    ['Subtotal (días iniciales)', fmtCOP(data.subtotalInicial)],
    ['Base días adicionales', fmtCOP(data.baseAdicional)],
    ['Descuento por días adicionales', (data.descuentoExtra*100).toFixed(0)+'%'],
    ['Subtotal (adicionales)', fmtCOP(data.subtotalAdicional)],
    ['Total a cancelar', `<strong>${fmtCOP(data.total)}</strong>`],
  ];

  cont.innerHTML = lines.map(([k,v]) => (
    `<div class="line"><span>${k}</span><span>${v}</span></div>`
  )).join("");

  $("#resultado-card").hidden = false;
}

/** Copiar resumen para e-mail */
function construirResumenPlano(idCliente, data){
  return [
    `ALQUIPC – Resumen de Facturación`,
    `ID Cliente: ${idCliente}`,
    `Fecha: ${todayISO()}`,
    `Opción: ${data.etiquetaUbicacion}`,
    `Equipos: ${data.equipos}`,
    `Días iniciales: ${data.diasIniciales}`,
    `Días adicionales: ${data.diasAdicionales} (desc ${(data.descuentoExtra*100).toFixed(0)}%)`,
    `Tarifa base: ${fmtCOP(data.tarifa)}`,
    `Subtotal inicial: ${fmtCOP(data.subtotalInicial)}`,
    `Subtotal adicionales: ${fmtCOP(data.subtotalAdicional)}`,
    `TOTAL: ${fmtCOP(data.total)}`,
  ].join("\n");
}

/** Persistencia ligera (usabilidad) */
function saveForm(data){
  localStorage.setItem('alq_form', JSON.stringify(data));
}
function loadForm(){
  try{
    const raw = localStorage.getItem('alq_form');
    if(!raw) return;
    const d = JSON.parse(raw);
    if(Number.isInteger(d.equipos)) $("#equipos").value = d.equipos;
    if(Number.isInteger(d.diasIniciales)) $("#diasIniciales").value = d.diasIniciales;
    if(Number.isInteger(d.diasAdicionales)) $("#diasAdicionales").value = d.diasAdicionales;
    if(['ciudad','fuera','establecimiento'].includes(d.opcion)) $("#opcion").value = d.opcion;
  }catch{}
}

/** Inicialización UI */
document.addEventListener('DOMContentLoaded', () => {
  $("#year").textContent = new Date().getFullYear();
  loadForm();

  const form = $("#alquiler-form");
  const btnLimpiar = $("#btn-limpiar");
  const btnCopiar = $("#btn-copiar");
  let ultimoResultado = null;
  let ultimoId = null;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    $("#form-error").textContent = "";

    const equipos = parseInt($("#equipos").value,10);
    const diasIniciales = parseInt($("#diasIniciales").value,10);
    const diasAdicionales = parseInt($("#diasAdicionales").value,10) || 0;
    const opcion = $("#opcion").value;

    const entrada = { equipos, diasIniciales, diasAdicionales, opcion };
    saveForm(entrada);

    try{
      const data = calcularFactura(entrada);
      const idCliente = genClientId();
      ultimoResultado = data;
      ultimoId = idCliente;
      renderResultado(idCliente, data);
    }catch(err){
      $("#resultado-card").hidden = true;
      $("#form-error").textContent = err.message;
    }
  });

  btnLimpiar.addEventListener('click', () => {
    form.reset();
    $("#resultado-card").hidden = true;
    $("#form-error").textContent = "";
    localStorage.removeItem('alq_form');
  });

  btnCopiar.addEventListener('click', async () => {
    if(!ultimoResultado){ 
      $("#form-error").textContent = "Primero realiza un cálculo para copiar el resumen.";
      return;
    }
    const texto = construirResumenPlano(ultimoId, ultimoResultado);
    try{
      await navigator.clipboard.writeText(texto);
      $("#form-error").textContent = "Resumen copiado al portapapeles ✔";
    }catch{
      // Fallback: mostrar en prompt
      window.prompt("Copia el resumen (Ctrl+C y Enter):", texto);
    }
  });

  // Autopruebas mínimas (Testability - McCall)
  (function selfTests(){
    const cases = [
      {in:{equipos:2,diasIniciales:1,diasAdicionales:0,opcion:'ciudad'}, expectTotal: 2*35000*1},
      {in:{equipos:3,diasIniciales:4,diasAdicionales:2,opcion:'fuera'},  expectTotal: Math.round(3*35000*4*1.05)+Math.round(3*35000*2*0.98)},
      {in:{equipos:5,diasIniciales:2,diasAdicionales:5,opcion:'establecimiento'}, expectTotal: Math.round(5*35000*2*0.95)+Math.round(5*35000*5*0.98)},
    ];
    let ok = 0;
    for(const c of cases){
      const res = calcularFactura(c.in);
      if(res.total === c.expectTotal) ok++;
    }
    console.log(`[ALQUIPC] Autopruebas: ${ok}/${cases.length} casos OK`);
  })();
});
