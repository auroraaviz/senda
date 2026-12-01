const API = process.env.API_URL;
const USER = process.env.DEMO_USER;
const PASS = process.env.DEMO_PASS;
if (!API || !USER || !PASS) throw new Error("Faltan API_URL, DEMO_USER o DEMO_PASS");

let cookie = "";

async function call(method, path, body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(cookie && { Cookie: cookie }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json().catch(() => null);
}

const DATA = [
  {
    title: "Memoria del TFG", size: "LARGE", startDate: "2026-09-01", endDate: "2026-12-18",
    phases: [
      { name: "Revisión bibliográfica", weight: 2, dueDate: "2026-10-05", progress: 100 },
      { name: "Desarrollo del prototipo", weight: 4, dueDate: "2026-11-06", progress: 100 },
      { name: "Redacción de la memoria", weight: 3, dueDate: "2026-12-10", progress: 60 },      
      { name: "Preparación de la defensa", weight: 1, dueDate: "2026-12-15", progress: 0 },
    ],
  },
  {
    title: "Artículo para congreso", size: "MEDIUM", startDate: "2026-09-01", endDate: "2026-11-10",
    phases: [
      { name: "Revisión del estado del arte", weight: 2, dueDate: "2026-09-25", progress: 100 },
      { name: "Experimentos y resultados", weight: 4, dueDate: "2026-10-20", progress: 100 },
      { name: "Redacción y envío", weight: 2, dueDate: "2026-11-10", progress: 100 },
    ],
  },
  {
    title: "Tesis de máster", size: "LARGE", startDate: "2026-06-01", endDate: "2027-01-29",
    phases: [
      { name: "Marco teórico", weight: 2, dueDate: "2026-09-15", progress: 100 },
      { name: "Trabajo de campo (encuestas)", weight: 3, dueDate: "2026-11-12", progress: 40 },
      { name: "Análisis de datos", weight: 3, dueDate: "2026-12-10", progress: 0 },
      { name: "Redacción final y depósito", weight: 2, dueDate: "2027-01-15", progress: 0 },
    ],
  },
  {
    title: "Solicitud de beca de investigación", size: "MEDIUM", startDate: "2027-01-11", endDate: "2027-03-15",
    phases: [
      { name: "Elegir director y línea de trabajo", weight: 1, dueDate: "2027-01-25", progress: 0 },
      { name: "Redactar el anteproyecto", weight: 3, dueDate: "2027-02-20", progress: 0 },
      { name: "Reunir documentación y expediente", weight: 1, dueDate: "2027-03-10", progress: 0 },
    ],
  },
];

const loginRes = await fetch(`${API}/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ username: USER, password: PASS }),
});
if (!loginRes.ok) throw new Error(`Login falló: ${loginRes.status}`);
cookie = loginRes.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");

const existing = await call("GET", "/projects");
for (const p of existing) await call("DELETE", `/projects/${p.id}`);

for (const { phases, ...project } of DATA) {
  const created = await call("POST", "/projects", project);
  let order = 1;
  for (const ph of phases) {
    await call("POST", `/projects/${created.id}/phases`, { ...ph, orderNumber: order++ });
  }
  console.log(`✔ ${project.title}`);
}
console.log("Demo restaurada");