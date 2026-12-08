const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "studyflow-v1";
let data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"tasks":[],"goals":[]}');
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

$("today").textContent = new Intl.DateTimeFormat("es-MX", { weekday:"long", day:"numeric", month:"long", year:"numeric" }).format(new Date()).toUpperCase();

function renderTasks() {
  const list = $("taskList"); list.innerHTML = "";
  data.tasks.forEach(task => {
    const li = document.createElement("li"); li.className = `task-item ${task.done ? "done" : ""}`;
    const check = document.createElement("input"); check.type = "checkbox"; check.className = "task-check"; check.checked = task.done; check.setAttribute("aria-label", "Marcar tarea como completada");
    check.addEventListener("change", () => { task.done = check.checked; save(); renderTasks(); });
    const name = document.createElement("span"); name.className = "task-name"; name.textContent = task.name;
    const priority = document.createElement("span"); priority.className = `priority ${task.priority}`; priority.textContent = task.priority;
    const del = document.createElement("button"); del.className = "delete-task"; del.textContent = "×"; del.setAttribute("aria-label", "Eliminar tarea");
    del.addEventListener("click", () => { data.tasks = data.tasks.filter(t => t.id !== task.id); save(); renderTasks(); });
    li.append(check, name, priority, del); list.append(li);
  });
  const pending = data.tasks.filter(t => !t.done).length, done = data.tasks.filter(t => t.done).length;
  $("pendingCount").textContent = pending; $("doneCount").textContent = done;
  $("taskSummary").textContent = data.tasks.length ? `${done} de ${data.tasks.length} tareas completadas` : "Tus pendientes aparecerán aquí.";
  $("emptyState").hidden = data.tasks.length > 0;
}
$("taskForm").addEventListener("submit", e => {
  e.preventDefault(); const name = $("taskInput").value.trim(); if (!name) return;
  data.tasks.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), name, priority: $("priorityInput").value, done:false });
  $("taskInput").value = ""; save(); renderTasks();
});
$("clearDone").addEventListener("click", () => { data.tasks = data.tasks.filter(t => !t.done); save(); renderTasks(); });

function renderGoals() {
  const list = $("goalList"); list.innerHTML = "";
  data.goals.forEach(goal => {
    const li = document.createElement("li"); li.className = `goal-item ${goal.done ? "done" : ""}`;
    const check = document.createElement("input"); check.type = "checkbox"; check.checked = goal.done; check.setAttribute("aria-label", "Marcar objetivo como cumplido");
    check.addEventListener("change", () => { goal.done = check.checked; save(); renderGoals(); });
    const label = document.createElement("span"); label.textContent = goal.name;
    const del = document.createElement("button"); del.className = "delete-task"; del.textContent = "×"; del.setAttribute("aria-label", "Eliminar objetivo");
    del.addEventListener("click", () => { data.goals = data.goals.filter(g => g.id !== goal.id); save(); renderGoals(); });
    li.append(check, label, del); list.append(li);
  });
  $("goalCount").textContent = data.goals.filter(g => !g.done).length;
  $("goalEmpty").hidden = data.goals.length > 0;
}
$("goalForm").addEventListener("submit", e => {
  e.preventDefault(); const name = $("goalInput").value.trim(); if (!name) return;
  data.goals.push({ id: String(Date.now()), name, done:false }); $("goalInput").value = ""; save(); renderGoals();
});

let seconds = 25 * 60, interval = null;
function paintTimer() { $("timer").textContent = `${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`; }
$("startTimer").addEventListener("click", () => {
  if (interval) { clearInterval(interval); interval = null; $("startTimer").textContent = "Continuar"; return; }
  $("startTimer").textContent = "Pausar";
  interval = setInterval(() => { seconds--; paintTimer(); if (seconds <= 0) { clearInterval(interval); interval = null; $("startTimer").textContent = "Iniciar"; $("timerHint").textContent = "¡Bloque terminado! Tómate un descanso."; } }, 1000);
});
$("resetTimer").addEventListener("click", () => { if (interval) clearInterval(interval); interval = null; seconds = 25*60; paintTimer(); $("startTimer").textContent = "Iniciar"; $("timerHint").textContent = "Un bloque de 25 minutos para comenzar."; });

renderTasks(); renderGoals(); paintTimer();
