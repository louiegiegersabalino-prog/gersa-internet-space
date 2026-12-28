const canvas = document.querySelector("#canvas");
const ctx = canvas.getContext("2d", { alpha: false });
const colorInput = document.querySelector("#color");
const widthInput = document.querySelector("#width");
const backgroundInput = document.querySelector("#background");
const message = document.querySelector("#canvas-message");
const emptyHint = document.querySelector("#empty-hint");
const undoButton = document.querySelector("#undo");
const tools = [...document.querySelectorAll("[data-tool]")];

let activeTool = "pen";
let drawing = false;
let startPoint = null;
let snapshot = null;
let history = [];
let hasContent = false;
let initialCanvas = null;

function setMessage(text) { message.textContent = text; }
function pointFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height
  };
}
function updateUndo() { undoButton.disabled = history.length === 0; }
function saveHistory() {
  history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  if (history.length > 25) history.shift();
  updateUndo();
}
function markContent() { hasContent = true; emptyHint.hidden = true; }
function isAtInitialCanvas() {
  if (!initialCanvas) return false;
  const current = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const initial = initialCanvas.data;
  for (let i = 0; i < current.length; i += 1) if (current[i] !== initial[i]) return false;
  return true;
}
function syncEmptyHint() { emptyHint.hidden = !isAtInitialCanvas(); }
function resetCanvas() {
  ctx.fillStyle = backgroundInput.value;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  markContent();
}
function restoreSnapshot() {
  if (snapshot) ctx.putImageData(snapshot, 0, 0);
}
function applyStroke() {
  ctx.lineWidth = Number(widthInput.value);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = activeTool === "eraser" ? backgroundInput.value : colorInput.value;
  ctx.fillStyle = colorInput.value;
}
function drawShape(from, to) {
  applyStroke();
  ctx.beginPath();
  if (activeTool === "line") {
    ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
  } else if (activeTool === "rect") {
    ctx.strokeRect(from.x, from.y, to.x - from.x, to.y - from.y);
  } else if (activeTool === "circle") {
    const dx = to.x - from.x, dy = to.y - from.y;
    ctx.ellipse(from.x + dx / 2, from.y + dy / 2, Math.abs(dx / 2), Math.abs(dy / 2), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}
function chooseTool(tool) {
  activeTool = tool;
  tools.forEach(button => {
    const selected = button.dataset.tool === tool;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  canvas.style.cursor = tool === "select" ? "default" : tool === "text" ? "text" : "crosshair";
  setMessage(`Tool selected: ${tool}`);
}
tools.forEach(button => button.addEventListener("click", () => chooseTool(button.dataset.tool)));

canvas.addEventListener("pointerdown", event => {
  if (event.button !== 0) return;
  const point = pointFromEvent(event);
  drawing = true;
  startPoint = point;
  saveHistory();
  snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
  canvas.setPointerCapture(event.pointerId);
  markContent();

  if (activeTool === "text") {
    const value = window.prompt("Text to add:");
    if (value?.trim()) {
      applyStroke();
      ctx.fillStyle = colorInput.value;
      ctx.font = `bold ${Math.max(16, Number(widthInput.value) * 5)}px system-ui, sans-serif`;
      ctx.fillText(value.trim().slice(0, 120), point.x, point.y);
      markContent();
      setMessage("Text added to canvas");
    } else {
      history.pop(); updateUndo();
      syncEmptyHint();
    }
    drawing = false;
    snapshot = null;
  } else if (activeTool === "pen" || activeTool === "eraser") {
    applyStroke(); ctx.beginPath(); ctx.moveTo(point.x, point.y);
  }
});
canvas.addEventListener("pointermove", event => {
  if (!drawing || !startPoint) return;
  const point = pointFromEvent(event);
  if (activeTool === "pen" || activeTool === "eraser") {
    applyStroke(); ctx.lineTo(point.x, point.y); ctx.stroke();
  } else if (["line", "rect", "circle"].includes(activeTool)) {
    restoreSnapshot(); drawShape(startPoint, point);
  }
});
function finishDrawing() {
  if (!drawing) return;
  drawing = false;
  startPoint = null;
  snapshot = null;
  setMessage("Edit added · Undo is available");
}
function cancelDrawing() {
  if (!drawing) return;
  if (snapshot) ctx.putImageData(snapshot, 0, 0);
  if (history.length) history.pop();
  drawing = false;
  startPoint = null;
  snapshot = null;
  updateUndo();
  syncEmptyHint();
  setMessage("Drawing canceled");
}
canvas.addEventListener("pointerup", finishDrawing);
canvas.addEventListener("pointercancel", cancelDrawing);
canvas.addEventListener("pointerleave", event => { if (drawing && event.buttons === 0) finishDrawing(); });

document.querySelector("#image-upload").addEventListener("change", event => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    setMessage("Unsupported image. Choose PNG, JPG, or WebP."); event.target.value = ""; return;
  }
  if (file.size > 20 * 1024 * 1024) {
    setMessage("Image is too large. Maximum file size is 20 MB."); event.target.value = ""; return;
  }
  const imageUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    if (image.naturalWidth > 10000 || image.naturalHeight > 10000 || image.naturalWidth * image.naturalHeight > 40000000) {
      URL.revokeObjectURL(imageUrl);
      setMessage("Image dimensions are too large. Maximum is 40 megapixels.");
      event.target.value = "";
      return;
    }
    saveHistory();
    resetCanvas();
    const scale = Math.min(canvas.width / image.width, canvas.height / image.height);
    const width = image.width * scale, height = image.height * scale;
    ctx.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    URL.revokeObjectURL(imageUrl);
    markContent();
    setMessage(`Imported: ${file.name}`);
    event.target.value = "";
  };
  image.onerror = () => { URL.revokeObjectURL(imageUrl); setMessage("Could not read this image."); event.target.value = ""; };
  image.src = imageUrl;
});

undoButton.addEventListener("click", () => {
  const previous = history.pop();
  if (!previous) return;
  ctx.putImageData(previous, 0, 0);
  syncEmptyHint();
  updateUndo();
  setMessage("Last edit undone");
});
document.querySelector("#clear").addEventListener("click", () => {
  saveHistory(); resetCanvas(); initialCanvas = ctx.getImageData(0, 0, canvas.width, canvas.height); setMessage("Canvas cleared");
});
document.querySelector("#export").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "gersa-visual-creation.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
  setMessage("PNG exported to your device");
});
colorInput.addEventListener("input", () => {
  document.querySelector("#color-value").textContent = colorInput.value.toUpperCase();
});
widthInput.addEventListener("input", () => {
  document.querySelector("#width-value").textContent = `${widthInput.value} px`;
});
backgroundInput.addEventListener("change", () => {
  if (!hasContent || isAtInitialCanvas()) {
    ctx.fillStyle = backgroundInput.value;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    initialCanvas = ctx.getImageData(0, 0, canvas.width, canvas.height);
    hasContent = false;
    emptyHint.hidden = false;
  }
  setMessage("Blank-canvas and eraser color updated");
});

ctx.fillStyle = backgroundInput.value;
ctx.fillRect(0, 0, canvas.width, canvas.height);
initialCanvas = ctx.getImageData(0, 0, canvas.width, canvas.height);
chooseTool("pen");
setMessage("Ready · Draw on the canvas or choose another tool");

