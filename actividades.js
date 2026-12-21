"use strict";

visualMode.onchange = () => {
  byId("visualHint").hidden = !illustrated();
  const wasIllustrated = el.levelSelect.disabled;
  el.levelSelect.disabled = el.difficulty.disabled = illustrated();
  if (wasIllustrated !== illustrated()) preview();
  else renderValues();
  if (illustrated() && group?.mode && group.mode !== "normal") {
    group.mode = visualMode.value;
    showGroup();
    localStorage.setItem(classStorage, JSON.stringify(group));
  }
};

function configureSheet() {
  const count = Number(byId("lineCount").value);
  buildWritingLines(count);
  const sheet = el.sheet.container;
  sheet.querySelector(".drawing").hidden = !byId("drawing").checked;
  sheet.querySelectorAll("h3, .sheet-rubric").forEach(node => {
    node.hidden = !byId("includeRubric").checked;
  });
  sheet.style.setProperty("--spacing", Math.min(12, (byId("drawing").checked ? 92 : 132) / count) + "mm");
}

byId("sheetPanel").onchange = configureSheet;
byId("sheetPrint").onclick = openPdfPrintWindow;
configureSheet();

let chain;
function showTurn() {
  const last = chain.turn === chain.total;
  const prompt = last ? "Cierra la historia" : chain.turn === 1 ? "Empieza el cuento" : "Continúa la historia";
  byId("turnTitle").textContent = "Turno " + chain.turn + " de " + chain.total + " · " + prompt;
  putPicture(byId("chainClue"), chain.clue, chain.mode);
  byId("advance").textContent = last ? "Terminar historia" : "Pasar turno";
}

byId("chainForm").onsubmit = event => {
  event.preventDefault();
  if (state.isSpinning || (chain && !confirm("¿Empezar de nuevo y borrar la historia anterior?"))) return;
  const {protagonista, escenario, tercero} = state.values;
  chain = {turn: 1, total: byId("turns").valueAsNumber, clue: tercero,
    pool: [...getCurrentLevelData().tercero], mode: visualMode.value};
  chain.original = chain.pool;
  byId("story").replaceChildren();
  byId("sentence").value = "";
  byId("chainStart").textContent = "Volver a empezar";
  byId("chainGame").hidden = byId("contribution").hidden = false;
  byId("chainBase").replaceChildren();
  for (const value of [protagonista, escenario]) {
    const item = document.createElement("strong");
    putPicture(item, value, chain.mode);
    byId("chainBase").append(item);
  }
  showTurn();
};

byId("advance").onclick = () => {
  const sentence = byId("sentence");
  if (sentence.value.trim()) {
    const item = document.createElement("li");
    item.value = chain.turn;
    item.textContent = sentence.value.trim();
    byId("story").append(item);
    byId("story").scrollTop = byId("story").scrollHeight;
  }
  sentence.value = "";
  if (chain.turn === chain.total) {
    byId("turnTitle").textContent = "Fin de la historia";
    byId("chainClue").replaceChildren();
    byId("contribution").hidden = true;
    return;
  }
  chain.turn++;
  chain.pool = chain.pool.filter(value => value !== chain.clue);
  if (!chain.pool.length) chain.pool = [...chain.original];
  chain.clue = randomFrom(chain.pool);
  showTurn();
};
