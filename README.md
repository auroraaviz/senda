# 🌿 Senda — Organizador de proyectos académicos

![CI](https://github.com/auroraaviz/senda/actions/workflows/ci.yml/badge.svg)

Aplicación web fullstack para organizar proyectos del ámbito académico. Cada proyecto se divide en fases y el progreso general se calcula solo, ponderado por el peso de cada fase.

🔗 **Demo en producción:** [senda-chi.vercel.app](https://senda-chi.vercel.app)

## Probar la demo
> **Aviso:** la demo usa planes gratuitos. El backend (Render) se duerme tras 15 minutos sin uso, así que la primera carga puede tardar hasta un par de minutos. La base de datos (Aiven) también puede apagarse por inactividad; si no carga, vuelve a intentarlo pasados unos minutos. La cuenta demo es compartida, así que no guardes datos personales.

Puedes entrar sin registrarte:

- **Usuario:** `demo`
- **Contraseña:** `Demo-Senda-2026`

| Modo claro | Modo oscuro |
|---|---|
| ![Listado de proyectos](docs/home.png) | ![Listado en modo oscuro](docs/home-dark.png) |

![Detalle de proyecto con fases](docs/detalle.png)
![Calendario con fechas de fases](docs/calendario.png)

---

## Qué hace

- Registro, login y logout con **JWT en cookie `httpOnly`**
- Rutas protegidas: sin sesión, redirección automática a `/login`
- CRUD de **proyectos** y de **fases** (crear, ver, editar y borrar)
- Control de progreso por fase, con **recálculo ponderado** del progreso general
- Estado automático del proyecto: `PLANNED` · `IN_PROGRESS` · `COMPLETED` · `DELAYED`
- Interfaz con identidad propia: paleta, tipografías y micro-animaciones de progreso
- Cada usuario ve y gestiona solo sus proyectos (aislamiento de datos, comprobado también en las fases)
- Resumen con el progreso medio y un gráfico de proyectos por estado
- Filtro por estado y orden por progreso, fecha de entrega o título
- Calendario mensual con las fechas límite de las fases y las entregas de los proyectos; lo retrasado se marca en otro color
- API documentada con OpenAPI/Swagger: [senda-backend-6bws.onrender.com/swagger-ui/index.html](https://senda-backend-6bws.onrender.com/swagger-ui/index.html). La documentación es pública a propósito; los endpoints siguen protegidos
- Modo claro y oscuro, con selector en la cabecera

---

## Stack

**Frontend**
`Next.js` `React` `TypeScript` `Tailwind CSS v4` `Axios`

**Backend**
`Java 17` `Spring Boot` `Spring Security` `JWT` `Spring Data JPA` `Lombok` `BCrypt` `Maven` `OpenAPI/Swagger`

**Base de datos**
`MySQL`

**Despliegue**
`Vercel` `Render` `Docker` `Docker Compose` `Aiven`

**Testing**
`JUnit 5` `Mockito` `MockMvc` `H2` `Vitest` `Testing Library` `GitHub Actions`

---

## Arquitectura

```
Navegador → Vercel (Next.js) → /api/* rewrite → Render (Spring Boot) → Aiven (MySQL)
```

El navegador solo habla con el dominio de Vercel. Las peticiones a `/api/*` se reenvían
al backend con `rewrites` de Next.js, así la cookie es de primera parte y no hace falta
abrir CORS con credenciales en producción.

**Decisiones que tomé**
- **Cookie `httpOnly` en vez de `localStorage`:** el token no es accesible desde JavaScript, lo que reduce el riesgo ante XSS.
- **Proxy con `rewrites` en vez de `SameSite=None`:** más simple y más seguro.
- **Rutas protegidas desde el servidor:** los Server Components leen la cookie y redirigen con `redirect()`.
- **Errores centralizados:** `GlobalExceptionHandler` devuelve códigos claros (401 con credenciales incorrectas, 404 con recursos ajenos o inexistentes, 400 en validaciones) en lugar de un 500 genérico. Sin sesión, la API responde 403.
- **Aislamiento de datos por usuario:** cada consulta filtra por el usuario del token. Pedir un proyecto ajeno devuelve 404, y en las fases se comprueba además que la fase pertenece al proyecto de la URL.

---

## Estructura del repositorio

```
senda/
├── BACKEND/            API REST (config, controller, dto, exception, mapper, model, repository, service)
├── FRONTEND/           Next.js (App Router), componentes y next.config.ts con los rewrites
├── scripts/            seed-demo.mjs: restaura los datos de la cuenta demo
└── docker-compose.yml  MySQL + backend + frontend con un comando
```

---

## Ejecutar en local

### Opción A: Docker (recomendada)

Solo necesitas [Docker Desktop](https://www.docker.com/products/docker-desktop/). Levanta MySQL, el backend y el frontend con un comando:

```bash
docker compose up --build
```

Abre [http://localhost:3000](http://localhost:3000), regístrate y empieza. La documentación de la API queda en [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html). Para parar: `docker compose down` (añade `-v` para borrar también los datos).

### Opción B: sin Docker

**1. Base de datos:** crea una base de datos MySQL vacía llamada `organizador_proyectos` (Hibernate crea las tablas al arrancar).

**2. Backend** (`http://localhost:8080`)

```bash
cd BACKEND
./mvnw spring-boot:run     # en Windows: .\mvnw spring-boot:run
```

Sin variables de entorno, el backend se conecta a un MySQL local (`localhost:3306`, base `organizador_proyectos`, usuario `root` sin contraseña). Las variables solo hacen falta para apuntar a otra base de datos o en producción.

Variables de entorno:

| Variable | Descripción |
|---|---|
| `DB_HOST` | Host de la base de datos |
| `DB_PORT` | Puerto de la base de datos |
| `DB_NAME` | Nombre de la base de datos |
| `DB_USER` | Usuario de la base de datos |
| `DB_PASSWORD` | Contraseña de la base de datos |
| `DB_SSL_MODE` | Modo SSL de la conexión (por ejemplo `REQUIRED` en Aiven) |
| `JWT_SECRET` | Clave secreta para firmar los tokens |
| `COOKIE_SECURE` | `true` en producción (HTTPS), `false` en local |
| `PORT` | Puerto del servidor (opcional, por defecto `8080`) |

**3. Frontend** (`http://localhost:3000`)

```bash
cd FRONTEND
npm install
npm run dev
```

Con un archivo `FRONTEND/.env.local`:

```env
BACKEND_URL=http://localhost:8080
```

### Restaurar los datos de la demo

El script borra y recrea los proyectos de la cuenta indicada, así que úsalo solo con la demo o con una cuenta de pruebas:

```powershell
$env:API_URL="http://localhost:8080"; $env:DEMO_USER="demo"; $env:DEMO_PASS="..."; node scripts/seed-demo.mjs
```

Requiere Node 18 o superior.

---

## Tests

**Backend:** 38 tests con JUnit 5, Mockito y MockMvc. No necesitan una base de datos externa: la lógica se prueba con tests unitarios y los de integración usan H2 en memoria.

- Lógica de negocio: progreso ponderado, estado del proyecto y fases retrasadas.
- Seguridad (integración): acceso sin sesión (403), token inválido y aislamiento de datos entre usuarios, tanto en proyectos como en fases.

```bash
cd BACKEND
./mvnw test     # en Windows: .\mvnw test
```

**Frontend:** 25 tests con Vitest y Testing Library: listado de proyectos (filtros por estado, contadores y orden), lógica del calendario (fases retrasadas, fases sin fecha, cuadrícula mensual y entregas), próximas entregas (cuenta atrás y ordenación) y formateo de fechas.

```bash
cd FRONTEND
npm test
```

Todos los tests se ejecutan automáticamente en GitHub Actions en cada push.

---

## Dónde encontrarme

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Aurora_Ávila-0077B5?style=flat&logo=linkedin)](https://www.linkedin.com/in/aurora-avila-dev/)
[![GitHub](https://img.shields.io/badge/GitHub-auroraaviz-181717?style=flat&logo=github)](https://github.com/auroraaviz)
[![Email](https://img.shields.io/badge/Email-auroraavilaizquierdo@gmail.com-D14836?style=flat&logo=gmail)](mailto:auroraavilaizquierdo@gmail.com)

---

_Almería, España · Abierta a oportunidades🌱_
