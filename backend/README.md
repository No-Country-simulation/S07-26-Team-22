# Email Service — Backend

Servicio backend construido con **Node.js + TypeScript + Express + Prisma (driver adapter `pg`) + PostgreSQL**.

Este README explica cómo configurar el entorno de desarrollo completo y cómo desplegar el proyecto en **Windows, Linux o macOS**, usando Docker (recomendado) o de forma local sin Docker.

---

## Stack técnico

| Herramienta | Uso |
|---|---|
| Node.js + TypeScript | Runtime y tipado |
| Express 5 | Framework HTTP |
| Prisma 7 (`@prisma/client` + `@prisma/adapter-pg`) | ORM con driver adapter nativo `pg` |
| PostgreSQL 16 | Base de datos |
| `pg` | Driver de conexión a PostgreSQL |
| `dotenv` | Carga de variables de entorno |
| `bcrypt` | Hash de contraseñas |
| `resend` | Envío de emails |
| `tsx` | Ejecución de TypeScript en desarrollo (con `watch`) |
| Docker + Docker Compose | Entorno reproducible multiplataforma |

---

## Requisitos previos

### Opción recomendada: Docker
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows/Mac) o Docker Engine + Docker Compose (Linux)
- Git

### Opción alternativa: entorno local sin Docker
- [Node.js](https://nodejs.org/) v20 o superior
- [PostgreSQL](https://www.postgresql.org/download/) instalado localmente (v16 recomendado)
- Git

---

## 0. Clonar el repositorio y configurar Git (primera vez)

```bash
git clone https://github.com/No-Country-simulation/S07-26-Team-22
cd <carpeta-del-proyecto>/backend
```

Si es la primera vez que usas Git en esta máquina, configura tu identidad (necesario para poder hacer commits):

```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tu-email@ejemplo.com"
```

> ⚠️ Verifica que no queden espacios extra dentro de las comillas al pegar el comando — un espacio antes del email puede causar errores más adelante.

---

## 🚀 Opción A — Levantar todo con Docker (recomendado)

Esta es la forma más simple y **funciona igual en Windows, Linux y macOS**, sin instalar Postgres ni Node en tu máquina. Docker se encarga de instalar dependencias, generar el cliente de Prisma y levantar la base de datos automáticamente.

### 1. Crear el archivo `.env`

```bash
cp env.example .env
```

Contenido esperado de `.env` para Docker (ya viene así en `env.example`):

```
DATABASE_URL="postgresql://postgres:postgres@db:5432/postgres?schema=public"
```

> ⚠️ Dentro de Docker, el host de la base de datos es `db` (nombre del servicio en `docker-compose.yml`), **no** `localhost`.

### 2. Levantar los contenedores

```bash
docker compose up --build
```

Esto levanta dos contenedores:
- `db`: PostgreSQL 16, expuesto en el puerto `5433` del host (para evitar conflicto con instalaciones locales de Postgres).
- `backend`: el servidor Express, expuesto en el puerto `3000`. El `Dockerfile` ya instala dependencias (`npm install`) y genera el cliente de Prisma (`npx prisma generate`) dentro de la imagen.

### 3. Aplicar las migraciones de la base de datos

En otra terminal, con los contenedores corriendo:

```bash
docker compose exec backend npx prisma migrate dev --name init
```

Esto crea las tablas definidas en `prisma/schema.prisma` dentro de la base de datos del contenedor `db`.

### 4. Verificar que funciona

Abre en el navegador:
```
http://localhost:3000
```

Deberías ver el mensaje de confirmación del servidor.

### Comandos útiles de Docker

| Acción | Comando |
|---|---|
| Levantar en segundo plano | `docker compose up -d` |
| Ver logs del backend | `docker compose logs -f backend` |
| Detener todo | `docker compose down` |
| Detener y borrar datos de la DB | `docker compose down -v` |
| Reconstruir tras cambiar dependencias | `docker compose up --build` |
| Ejecutar un comando dentro del backend | `docker compose exec backend <comando>` |
| Abrir una shell en el contenedor | `docker compose exec backend sh` |
| Ver el estado de los contenedores | `docker compose ps` |

---

## 🖥️ Opción B — Entorno local sin Docker (configuración completa)

Útil para desarrollo con debugging directo en tu máquina, sin pasar por contenedores.

### 1. Instalar dependencias del proyecto

```bash
npm install
```

Esto instala Express, Prisma, el driver `pg`, `bcrypt`, `resend`, `tsx`, TypeScript y el resto de dependencias listadas en `package.json`.

### 2. Instalar y configurar PostgreSQL local

- Descarga e instala Postgres desde [postgresql.org](https://www.postgresql.org/download/) (v16 recomendado).
- Durante la instalación, define un usuario y contraseña (anótalos, los necesitarás en el `.env`).
- Confirma que el servicio quedó corriendo y escuchando en el puerto `5432` (puerto por defecto).

### 3. Configurar variables de entorno

```bash
cp env.example .env
```

Edita `.env` y reemplaza la línea de Docker por la conexión a tu Postgres local:

```
DATABASE_URL="postgresql://<usuario>:<password>@localhost:5432/<nombre_db>?schema=public"
```

> ⚠️ Si tu contraseña tiene caracteres especiales (`@`, `)`, `#`, espacios, etc.), debes codificarlos en formato URL. Ejemplos: `)` → `%29`, `@` → `%40`, `#` → `%23`. Puedes usar `encodeURIComponent("tu-password")` en la consola de Node para generar la versión codificada.

### 4. Generar el cliente de Prisma

Prisma necesita generar el cliente TypeScript basado en `prisma/schema.prisma` antes de poder usarlo en el código:

```bash
npx prisma generate
```

Esto crea la carpeta `src/generated/` (no se versiona en git — cada quien la genera localmente).

### 5. Aplicar las migraciones

```bash
npx prisma migrate dev --name init
```

Esto crea las tablas en tu base de datos local según el esquema definido. Si ya existen migraciones previas en `prisma/migrations/`, este comando las aplica en orden.

> 💡 Otros comandos útiles de Prisma:
> - `npx prisma studio` — abre una interfaz visual para explorar/editar los datos.
> - `npx prisma migrate reset` — borra la base de datos y reaplica todas las migraciones desde cero (útil si algo quedó inconsistente).
> - `npx prisma validate` — valida que el `schema.prisma` no tenga errores de sintaxis.

### 6. Levantar el servidor

```bash
npm run dev
```

Esto corre `tsx watch src/index.ts`, que reinicia el servidor automáticamente al detectar cambios. Por defecto escucha en `http://localhost:3000`.

### 7. Verificar que funciona

Abre `http://localhost:3000` en el navegador — deberías ver el mensaje de confirmación del servidor.

---

## Scripts disponibles

| Script | Comando | Descripción |
|---|---|---|
| `npm run dev` | `tsx watch src/index.ts` | Levanta el servidor en modo desarrollo con recarga automática |

---

## Variables de entorno

| Variable | Descripción | Ejemplo |
|---|---|---|
| `DATABASE_URL` | Cadena de conexión a PostgreSQL | `postgresql://user:pass@host:5432/db?schema=public` |

Consulta `env.example` para la plantilla completa. **Nunca subas tu `.env` real al repositorio.**

---

## Estructura relevante del proyecto

```
backend/
├── src/
│   ├── index.ts                # Punto de entrada del servidor (usado por `npm run dev`)
│   ├── lib/
│   │   └── prisma.ts           # Cliente Prisma configurado con el adapter pg
│   ├── services/
│   │   └── authService.ts      # Lógica de autenticación
│   └── generated/               # Cliente Prisma generado — NO se versiona en git
├── prisma/
│   ├── schema.prisma            # Definición del esquema de la base de datos
│   └── migrations/              # Historial de migraciones (sí se versiona)
├── prisma.config.ts             # Configuración de Prisma CLI (carga DATABASE_URL vía dotenv)
├── tsconfig.json                # Configuración de TypeScript
├── Dockerfile                   # Imagen del backend
├── docker-compose.yml           # Orquesta backend + base de datos
├── .dockerignore
├── env.example                  # Plantilla de variables de entorno
└── .env                         # Variables reales — NO se versiona en git
```

---

## Problemas comunes

**Error `P1001: Can't reach database server`**
La base de datos no está corriendo o el puerto en `DATABASE_URL` no coincide con el real. Verifica con `docker compose ps` (Docker) o revisando el servicio de Postgres local.

**Error `P1000: Authentication failed`**
Contraseña incorrecta o mal codificada en la URL, o hay dos instancias de Postgres compitiendo por el mismo puerto (ej. una instalación nativa y un contenedor Docker usando ambas el puerto `5432`).

**Puerto `5432` ocupado**
Si ya tienes Postgres instalado localmente además de usar Docker, el `docker-compose.yml` de este proyecto mapea la DB de Docker al puerto `5433` del host precisamente para evitar este conflicto.

**`SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`**
El `DATABASE_URL` no se está parseando correctamente — usualmente porque el `.env` está apuntando al host equivocado (ej. `db` cuando corres local sin Docker, en vez de `localhost`), o porque la contraseña no está codificada en formato URL.

**`PrismaClientInitializationError: ... A driver adapter is required`**
El código está creando `new PrismaClient()` sin pasarle el `adapter` de `pg`. Usa siempre el cliente exportado desde `src/lib/prisma.ts`, que ya viene configurado con el adapter — no instancies `PrismaClient` directamente en otros archivos.

**Error de editor: `Cannot find name 'process'` en `prisma.config.ts`**
Ocurre porque `prisma.config.ts` está fuera del `rootDir` (`src/`) definido en `tsconfig.json`, por lo que no hereda los tipos de `node`. Se soluciona agregando `/// <reference types="node" />` como primera línea del archivo. Es un error solo de tipado en el editor, no afecta la ejecución.

**Cambios en el código no se reflejan en Docker**
Confirma que el volumen `.:/app` esté montado en `docker-compose.yml` y que no tengas `node_modules` corrompiendo el montaje — usa `docker compose up --build` para forzar una reconstrucción limpia si es necesario.

**Git pide configurar identidad (`fatal: unable to auto-detect email address`)**
Corre `git config --global user.name "..."` y `git config --global user.email "..."` como se indica en el paso 0 de este README.

**`git push` falla porque la rama no tiene upstream**
```bash
git push --set-upstream origin <nombre-de-tu-rama>
```

---

## Notas para el equipo

- Nunca subir `.env` al repositorio (debe estar en `.gitignore`).
- Cada integrante del equipo debe crear su propio `.env` local a partir de `env.example`.
- `src/generated/` (cliente de Prisma) tampoco se versiona — se regenera con `npx prisma generate` (Docker ya lo hace automáticamente en el build).
- Al modificar `prisma/schema.prisma`, correr `npx prisma migrate dev --name <descripcion>` y avisar al equipo para que apliquen la nueva migración con `npx prisma migrate dev` en su entorno.
- Antes de hacer commit, revisar `git status` para confirmar que no se suban archivos sensibles (`.env`) ni generados (`src/generated`, `node_modules`).
