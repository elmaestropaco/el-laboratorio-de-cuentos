"use strict";

const classStorage = "lab_class_v1";
const byId = id => document.getElementById(id);
let group = null;

// Muestreo sin reemplazo sin construir todas las combinaciones.
function drawGroup(count) {
  const level = getCurrentLevelData();
  const keys = ["protagonista", "escenario", "tercero"];
  if (state.wildcardEnabled) keys.push("comodin");
  const pools = keys.map(key => {
    if (state.locked[key]) return [state.values[key]];
    return [...new Set(key === "comodin" ? currentWildcards() : level[key])];
  });
  const capacity = pools.reduce((size, pool) => size * pool.length, 1);
  if (capacity < count) return null;
  const swaps = new Map();
  const rows = Array.from({length: count}, (_, i) => {
    const last = capacity - i - 1;
    const index = randomInt(0, last);
    let code = swaps.get(index) ?? index;
    swaps.set(index, swaps.get(last) ?? last);
    return pools.map(pool => {
      const value = pool[code % pool.length];
      code = Math.floor(code / pool.length);
      return value;
    });
  });
  return {
    mode: visualMode.value,
    course: illustrated() ? level.title : level.title + " · " + el.difficulty.selectedOptions[0].text,
    labels: ["Protagonista", "Escenario", level.label3, "Comodín"].slice(0, keys.length),
    rows
  };
}

function showGroup() {
  byId("classResult").hidden = !group;
  byId("classList").replaceChildren();
  byId("classStatus").textContent = group
    ? group.course + " · " + group.rows.length + " retos distintos. Reparto guardado en este navegador."
    : "";
  if (!group) return;
  const table = document.createElement("table");
  const head = table.createTHead().insertRow();
  for (const title of ["N.º", ...group.labels, "Ficha"]) {
    const th = document.createElement("th");
    th.textContent = title;
    head.append(th);
  }
  const body = table.createTBody();
  group.rows.forEach((row, i) => {
    const tr = body.insertRow();
    tr.insertCell().textContent = i + 1;
    row.forEach((value, j) => {
      const cell = tr.insertCell();
      cell.dataset.label = group.labels[j];
      putPicture(cell, value, group.mode);
    });
    const button = document.createElement("button");
    button.textContent = "PDF";
    button.setAttribute("aria-label", "Ficha PDF del alumno " + (i + 1));
    button.onclick = () => printGroup("sheets", i);
    tr.insertCell().append(button);
  });
  byId("classList").append(table);
}

function writingSheet(row, index) {
  const sheet = el.sheet.container.cloneNode(true);
  sheet.removeAttribute("id");
  sheet.querySelector("h2").textContent = "Mi cuento · N.º " + (index + 1);
  sheet.querySelector("#sheetNivel").textContent = group.course;
  sheet.querySelector("#sheetThirdLabel").textContent = group.labels[2] + ":";
  sheet.querySelector("#sheetComodinWrap").classList.toggle("hidden", row.length < 4);
  const fields = ["sheetProtagonista", "sheetEscenario", "sheetTercero", "sheetComodin"];
  row.forEach((text, i) => putPicture(sheet.querySelector("#" + fields[i]), text, group.mode));
  sheet.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
  return sheet;
}

function printGroup(mode, index) {
  const output = byId("batchPrint");
  output.replaceChildren();
  if (mode === "list") {
    const heading = document.createElement("h2");
    heading.textContent = "Retos de clase · " + group.course;
    const table = byId("classList").firstElementChild.cloneNode(true);
    for (const row of table.rows) row.deleteCell(-1);
    output.append(heading, table);
  } else {
    group.rows.forEach((row, i) => {
      if (index === undefined || index === i) output.append(writingSheet(row, i));
    });
  }
  output.hidden = false;
  document.body.classList.add("printing-group");
  openPdfPrintWindow();
}

window.addEventListener("afterprint", () => {
  document.body.classList.remove("printing-group");
  byId("batchPrint").hidden = true;
  byId("batchPrint").replaceChildren();
});

byId("classForm").onsubmit = event => {
  event.preventDefault();
  if (state.isSpinning) return;
  const next = drawGroup(byId("classCount").valueAsNumber);
  if (!next) {
    byId("classStatus").textContent = "Faltan combinaciones distintas. Suelta alguna pista o amplía el banco. Se mantiene el reparto anterior, si lo había.";
    return;
  }
  if (group && !confirm("¿Sustituir el último reparto de clase?")) return;
  group = next;
  showGroup();
  try {
    localStorage.setItem(classStorage, JSON.stringify(group));
  } catch {
    byId("classStatus").textContent = "No se pudo guardar el reparto. Imprímelo antes de salir.";
  }
};
byId("classClear").onclick = () => {
  if (!confirm("¿Borrar el reparto de clase?")) return;
  localStorage.removeItem(classStorage);
  group = null;
  showGroup();
};
byId("classListPdf").onclick = () => printGroup("list");
byId("classSheetsPdf").onclick = () => printGroup("sheets");
try {
  const saved = JSON.parse(localStorage.getItem(classStorage));
  if (saved?.rows?.length && saved.rows.length <= 100 && saved.rows.every(row => Array.isArray(row) && row.length === saved.labels.length)) {
    group = saved;
    byId("classCount").value = saved.rows.length;
    showGroup();
  }
} catch {
  group = null;
}
