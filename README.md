# SantaSorteo — Intercambio Navideño Familiar

Aplicación web full-stack para organizar el intercambio navideño en familia: listas de deseos con protección anti-spoiler, apartado atómico de regalos, preguntas anónimas, sorteo de Amigo Secreto con exclusiones, aprobación de nuevos miembros y una interfaz festiva en **Modo Dual** con íconos retro pixel art.

---

## Características principales

### Interfaz y Experiencia (Frontend)
- **Modo Dual (Noche Navideña / Nieve Clara):** tema oscuro invernal por defecto con interruptor a tema claro nieve, persistido en `localStorage`.
- **Estilo navideño ligero y responsivo:** diseñado para computadoras y celulares con tipografía moderna (`Outfit` + `Poppins`), íconos retro pixel art personalizados (cero emojis por defecto), nieve parallax retro de 3 capas en el fondo y guirnalda `LightRope` en la barra de navegación.
- **Login animado:** escena de Santa Claus en helicóptero con nubes adaptadas al tema y árbol navideño retro pixel art animado en el botón de inicio de sesión.
- **Cuenta regresiva en vivo:** contador responsivo hacia la fecha configurada del intercambio (o hacia el 25 de diciembre).
- **Sobre navideño interactivo en Sorteo:** sobre pixel art con animación de apertura/cierre para revelar en privado a tu Amigo Secreto.
- **Música navideña opcional:** cajita musical sintetizada con Web Audio API (apagada por defecto, 0 KB de archivos de audio externos).

### Lógica y Seguridad (Backend)
- **Acceso familiar protegido (*fail-closed*):** registro con `CODIGO_FAMILIA`, validación de datos, aprobación de nuevos miembros por el administrador y contraseñas hasheadas con `bcrypt`.
- **Seguridad:** cabeceras HTTP con `helmet`, CORS restringido a `FRONTEND_URL`, límite de payload (`100kb`) y rate limiting en login/registro.
- **Regla anti-spoiler:** al consultar tu propia lista (`GET /api/regalos/mios` o `GET /api/regalos/usuario/:userId` con tu propio ID), los campos `compradoPor` y `archivado` nunca se exponen.
- **Borrado lógico silencioso:** si eliminas un regalo que otro familiar ya apartó, se archiva en silencio (`archivado: true`) para no arruinar la sorpresa ni borrar el registro de compra del familiar. Si el comprador lo libera después, se elimina definitivamente.
- **Apartado atómico:** evita condiciones de carrera si dos familiares intentan apartar el mismo regalo simultáneamente e impide apartar regalos propios.
- **Preguntas anónimas:** permite hacer preguntas sobre regalos de otros familiares sin revelar la identidad del autor.
- **Sorteo de Amigo Secreto:** algoritmo sin auto-asignaciones con soporte para exclusiones (simples o mutuas), presupuesto sugerido y fecha del intercambio.

---

## Stack Tecnológico

- **Frontend:** React 19, Vite 8, React Router 7, Tailwind CSS v4, Vitest + Testing Library.
- **Backend:** Node.js, Express 5, MongoDB + Mongoose, JWT, bcrypt, Helmet, CORS, express-rate-limit, `node:test`.

---

## Estructura del Proyecto

```text
SantaSorteo/
├── BackendNavidad/
│   ├── backend/
│   │   ├── config/          # Conexión a MongoDB
│   │   ├── controllers/     # Lógica de usuarios, regalos y sorteo
│   │   ├── middleware/      # Auth JWT, admin, rate limiting y manejo de errores
│   │   ├── models/          # Esquemas Mongoose (User, Regalo, Sorteo)
│   │   ├── routes/          # Rutas REST (/api/users, /api/regalos, /api/sorteo)
│   │   ├── scripts/         # Utilidad CLI para asignar rol admin (setAdmin.js)
│   │   ├── tests/           # Pruebas unitarias y de integración
│   │   └── utils/           # Algoritmo de sorteo, validadores y constantes
│   ├── .env.example
│   └── package.json
├── FrontNavidad/
│   └── frontend/
│       ├── src/
│       │   ├── assets/      # Texturas de nieve retro y recursos visuales
│       │   ├── components/  # Navbar, RegaloCard, PreguntasRegalo, christmas/*, sorteo/*
│       │   ├── context/     # AuthContext y ThemeContext (Modo Dual, nieve, música)
│       │   ├── hooks/       # useApi
│       │   ├── pages/       # Login, Home, ListaFamiliar, MiLista, MisCompras, Sorteo
│       │   ├── services/    # Cliente HTTP (api.js)
│       │   └── utils/       # Constantes y utilidades de prioridades/precios
│       └── package.json
└── README.md
```

---

## Instalación y Configuración

### 1. Backend (`BackendNavidad/`)

1. Instala dependencias:
   ```bash
   cd BackendNavidad
   npm install
   ```
2. Crea `BackendNavidad/.env` tomando como base `BackendNavidad/.env.example`:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGO_DB=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/<nombre_bd>?retryWrites=true&w=majority
   JWT_SECRET=genera_un_secreto_hex_de_64_caracteres
   CODIGO_FAMILIA=tu_codigo_familiar_secreto
   FRONTEND_URL=http://localhost:5173
   ADMIN_EMAIL=admin@ejemplo.com
   ```
   > Si falta `MONGO_DB`, `JWT_SECRET` o `CODIGO_FAMILIA`, el servidor se detiene al arrancar.
3. Ejecuta el servidor:
   ```bash
   # Desarrollo (con nodemon)
   npm run server

   # Producción
   npm start
   ```
   URL base local: `http://localhost:5000`.

### 2. Frontend (`FrontNavidad/frontend/`)

1. Instala dependencias:
   ```bash
   cd FrontNavidad/frontend
   npm install
   ```
2. Ejecuta el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   URL local por defecto: `http://localhost:5173`.

---

## Scripts Disponibles

### Backend (`BackendNavidad/`)
| Comando | Descripción |
| :--- | :--- |
| `npm run server` | Inicia el servidor en modo desarrollo con `nodemon`. |
| `npm start` | Inicia el servidor en modo normal/producción. |
| `npm test` | Ejecuta la suite de pruebas (`node --test`). |
| `npm run lint` | Ejecuta ESLint sobre `backend/`. |
| `npm run set-admin` | Script CLI para otorgar permisos de administrador a un usuario. |

### Frontend (`FrontNavidad/frontend/`)
| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia Vite en modo desarrollo. |
| `npm run build` | Genera el bundle de producción en `dist/`. |
| `npm run preview` | Previsualiza el build de producción. |
| `npm test` | Ejecuta las pruebas con Vitest. |
| `npm run lint` | Ejecuta ESLint sobre el proyecto frontend. |

---

## API REST (Resumen de Endpoints)

### Usuarios (`/api/users`)
| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/users/register` | Público *(rate-limited)* | Registra un familiar validando `codigoFamilia` y contraseña (`>= 5` caracteres). |
| `POST` | `/api/users/login` | Público *(rate-limited)* | Autentica credenciales y devuelve token JWT. |
| `GET` | `/api/users/data` | Privado (JWT) | Devuelve los datos del usuario autenticado. |
| `GET` | `/api/users/familia` | Privado (JWT) | Lista los miembros aprobados del grupo familiar. |
| `GET` | `/api/users/pendientes` | Solo Admin | Lista solicitudes de registro pendientes de aprobación. |
| `PUT` | `/api/users/:id/aprobar` | Solo Admin | Aprueba el registro de un familiar pendiente. |
| `DELETE` | `/api/users/:id/rechazar` | Solo Admin | Rechaza y elimina una solicitud pendiente. |

### Regalos (`/api/regalos`) — *Requiere `Authorization: Bearer <TOKEN>`*
| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/regalos/mios` | Obtiene tu lista ordenada por prioridad y fecha (sin `compradoPor`). |
| `GET` | `/api/regalos/usuario/:userId` | Obtiene la lista de un familiar con `compradoPor` (si es tu ID, aplica anti-spoiler). |
| `GET` | `/api/regalos/mis-compras` | Lista los regalos que apartaste para otros familiares. |
| `POST` | `/api/regalos` | Crea un regalo (`titulo`, `descripcion?`, `enlace?`, `precioAprox?`, `prioridad?` `1–4`). |
| `PUT` | `/api/regalos/:id` | Edita un regalo propio. |
| `DELETE` | `/api/regalos/:id` | Elimina un regalo propio (o lo archiva en silencio si ya fue apartado). |
| `PUT` | `/api/regalos/:id/comprar` | Aparta atómicamente el regalo de otro familiar. |
| `PUT` | `/api/regalos/:id/liberar` | Libera un regalo apartado por ti (si estaba archivado, lo borra definitivamente). |
| `POST` | `/api/regalos/:id/preguntas` | Envía una pregunta anónima sobre el regalo de otro familiar. |
| `PUT` | `/api/regalos/:id/preguntas/:preguntaId/responder` | Responde una pregunta anónima en un regalo propio. |

### Sorteo de Amigo Secreto (`/api/sorteo`)
| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/sorteo/estado` | Privado | Estado, presupuesto, fecha y participantes (nunca expone asignaciones). |
| `GET` | `/api/sorteo/mi-asignacion` | Privado | Devuelve únicamente a quién te tocó regalar. |
| `PUT` | `/api/sorteo/config` | Solo Admin | Configura título, presupuesto, fecha y exclusiones. |
| `POST` | `/api/sorteo/ejecutar` | Solo Admin | Ejecuta el sorteo respetando exclusiones y sin auto-asignaciones. |
| `POST` | `/api/sorteo/reiniciar` | Solo Admin | Reinicia el sorteo manteniendo la configuración. |

---

## Autor

Sebastian A. Chan Hernández — Ingeniería de Software, Anáhuac Mayab
