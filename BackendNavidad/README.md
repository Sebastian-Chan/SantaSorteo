# SantaSorteo — API REST de Lista de Regalos Navideña

API RESTful desarrollada con **Node.js, Express 5 y MongoDB (Mongoose)** para gestionar listas de deseos familiares con autenticación JWT, protección anti-spoiler y apartado atómico de regalos.

## Características principales

- **Acceso familiar protegido (*fail-closed*):** el registro exige `CODIGO_FAMILIA`, validación de datos y contraseña mínima de 5 caracteres hasheada con `bcrypt`.
- **Seguridad:** cabeceras HTTP con `helmet`, CORS restringido a `FRONTEND_URL`, límite de payload (`100kb`) y rate limiting en login/registro (`10` intentos cada `15` minutos por IP).
- **Regla anti-spoiler:** al consultar tu propia lista (`GET /api/regalos/mios` o `GET /api/regalos/usuario/:userId` con tu propio ID), los campos `compradoPor` y `archivado` nunca se devuelven.
- **Borrado lógico silencioso:** si eliminas un regalo que otro familiar ya apartó, el regalo se archiva en silencio (`archivado: true`) para no arruinar la sorpresa ni borrar el registro de compra del familiar. Si luego el comprador lo libera, se elimina definitivamente.
- **Apartado atómico:** evita condiciones de carrera si dos familiares intentan apartar el mismo regalo al mismo tiempo, e impide apartar regalos propios.
- **Escala de prioridades (`1`–`4`):**
  - `1`: Bajo
  - `2`: Medio *(por defecto)*
  - `3`: Alto
  - `4`: ¡Lo necesito ya!

## Instalación

1. Instalar dependencias desde `BackendNavidad/`:
   ```bash
   cd BackendNavidad
   npm install
   ```

2. Copiar `.env.example` a `.env` en `BackendNavidad/.env` y configurar las variables obligatorias:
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

## Ejecución

- Producción / normal:
  ```bash
  npm start
  ```
- Desarrollo (con `nodemon`):
  ```bash
  npm run server
  ```

- Pruebas automatizadas:
  ```bash
  npm test
  ```

La URL base local es `http://localhost:5000`.

## Endpoints

### Usuarios (`/api/users`)

| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/users/register` | Público *(rate-limited)* | Registra un nuevo familiar validando `codigoFamilia` y contraseña (`>= 5` caracteres). |
| `POST` | `/api/users/login` | Público *(rate-limited)* | Autentica credenciales y devuelve token JWT. |
| `GET` | `/api/users/data` | Privado (Bearer JWT) | Devuelve los datos del usuario autenticado. |
| `GET` | `/api/users/familia` | Privado (Bearer JWT) | Lista los miembros registrados (`_id`, `name`, `createdAt`). |

### Regalos (`/api/regalos`)

Todos los endpoints de regalos requieren el header `Authorization: Bearer <TOKEN_JWT>`.

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/regalos/mios` | Obtiene tu lista de regalos ordenada por prioridad y fecha (sin `compradoPor`). |
| `GET` | `/api/regalos/usuario/:userId` | Obtiene la lista de un familiar con `compradoPor` poblado (si `:userId` es tuyo, aplica anti-spoiler). |
| `GET` | `/api/regalos/mis-compras` | Lista los regalos que tú ya apartaste para otros familiares. |
| `POST` | `/api/regalos` | Crea un regalo (`titulo`, `descripcion?`, `enlace?` `http/https`, `precioAprox?`, `prioridad?` `1-4`). |
| `PUT` | `/api/regalos/:id` | Edita un regalo propio. |
| `DELETE` | `/api/regalos/:id` | Elimina un regalo propio (o lo archiva en silencio si ya fue apartado). |
| `PUT` | `/api/regalos/:id/comprar` | Aparta atómicamente el regalo de otro familiar. |
| `PUT` | `/api/regalos/:id/liberar` | Libera un regalo que tú habías apartado (si estaba archivado, lo borra definitivamente). |
| `POST` | `/api/regalos/:id/preguntas` | Envía una pregunta anónima sobre el regalo de otro familiar (sin exponer `autor`). |
| `PUT` | `/api/regalos/:id/preguntas/:preguntaId/responder` | Responde una pregunta anónima recibida en un regalo propio. |

### Sorteo de Amigo Secreto (`/api/sorteo`)

| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/sorteo/estado` | Privado | Estado, presupuesto, fecha y participantes (nunca expone asignaciones). |
| `GET` | `/api/sorteo/mi-asignacion` | Privado | Devuelve únicamente a quién le tocó regalar al usuario autenticado. |
| `PUT` | `/api/sorteo/config` | Solo Admin | Configura título, presupuesto, fecha y exclusiones. |
| `POST` | `/api/sorteo/ejecutar` | Solo Admin | Ejecuta el sorteo respetando exclusiones y sin auto-asignaciones. |
| `POST` | `/api/sorteo/reiniciar` | Solo Admin | Reinicia el sorteo manteniendo la configuración. |

## Autor

Sebastian A. Chan Hernández — Ingeniería de Software, Anáhuac Mayab
