Email Service — Backend
Servicio backend construido con Node.js + TypeScript + Express + Prisma (driver adapter `pg`) + PostgreSQL.
Este README explica cómo levantar el proyecto en Windows, Linux o macOS usando Docker (recomendado) o de forma local sin Docker.
---
Requisitos previos
Opción recomendada: Docker
Docker Desktop (Windows/Mac) o Docker Engine + Docker Compose (Linux)
Opción alternativa: entorno local sin Docker
Node.js v20 o superior
PostgreSQL instalado localmente (v16 recomendado)
---
🚀 Opción A — Levantar todo con Docker (recomendado)
Esta es la forma más simple y funciona igual en Windows, Linux y macOS, sin instalar Postgres ni Node en tu máquina.
1. Clonar el repositorio
```bash
git clone https://github.com/No-Country-simulation/S07-26-Team-22
cd <carpeta-del-proyecto>/backend
```
2. Crear el archivo `.env`
Copia el archivo de ejemplo y ajústalo si es necesario (los valores por defecto ya funcionan con Docker):
```bash
cp .env.example .env
```
Contenido esperado de `.env` para Docker:
```
DATABASE\_URL="postgresql://postgres:postgres@db:5432/postgres?schema=public"
```
> ⚠️ Dentro de Docker, el host de la base de datos es `db` (nombre del servicio en `docker-compose.yml`), \*\*no\*\* `localhost`.
3. Levantar los contenedores
```bash
docker compose up --build
```
Esto levanta dos contenedores:
`db`: PostgreSQL 16, expuesto en el puerto `5433` del host (para evitar conflicto con instalaciones locales de Postgres).
`backend`: el servidor Express, expuesto en el puerto `3000`.
4. Aplicar las migraciones de la base de datos
En otra terminal, con los contenedores corriendo:
```bash
docker compose exec backend npx prisma migrate dev --name init
```
5. Verificar que funciona
Abre en el navegador:
```
http://localhost:3000
```
Deberías ver el mensaje de confirmación del servidor.
Comandos útiles de Docker
Acción	Comando
Levantar en segundo plano	`docker compose up -d`
Ver logs del backend	`docker compose logs -f backend`
Detener todo	`docker compose down`
Detener y borrar datos de la DB	`docker compose down -v`
Reconstruir tras cambiar dependencias	`docker compose up --build`
Ejecutar un comando dentro del backend	`docker compose exec backend <comando>`
Abrir una shell en el contenedor	`docker compose exec backend sh`
---
🖥️ Opción B — Entorno local sin Docker
Útil para desarrollo con debugging directo en tu máquina.
1. Instalar dependencias
```bash
cd backend
npm install
```
2. Configurar PostgreSQL local
Asegúrate de tener Postgres corriendo localmente y crea una base de datos. Luego configura tu `.env`:
```
DATABASE\_URL="postgresql://<usuario>:<password>@localhost:5432/<nombre\_db>?schema=public"
```
> ⚠️ Si tu contraseña tiene caracteres especiales (`@`, `)`, `#`, etc.), debes codificarlos en formato URL (ej. `)` → `%29`).
3. Generar el cliente de Prisma y aplicar migraciones
```bash
npx prisma generate
npx prisma migrate dev --name init
```
4. Levantar el servidor
```bash
npm run dev
```
Por defecto corre en `http://localhost:3000`.
---
Variables de entorno
Variable	Descripción	Ejemplo
`DATABASE\_URL`	Cadena de conexión a PostgreSQL	`postgresql://user:pass@host:5432/db?schema=public`
Consulta `.env.example` para la plantilla completa.
---
Estructura relevante del proyecto
```
backend/
├── src/
│   ├── index.ts          # Punto de entrada del servidor
│   ├── lib/
│   │   └── prisma.ts     # Cliente Prisma configurado con el adapter pg
│   └── generated/        # Cliente Prisma generado (no se versiona en git)
├── prisma/
│   ├── schema.prisma     # Definición del esquema de la base de datos
│   └── migrations/       # Historial de migraciones
├── prisma.config.ts      # Configuración de Prisma CLI
├── Dockerfile
├── docker-compose.yml
└── .env                  # No se versiona en git — usar .env.example como plantilla
```
---
Problemas comunes
Error `P1001: Can't reach database server`
La base de datos no está corriendo o el puerto en `DATABASE\_URL` no coincide con el real. Verifica con `docker compose ps` (Docker) o revisando el servicio de Postgres local.
Error `P1000: Authentication failed`
Contraseña incorrecta o mal codificada en la URL, o hay dos instancias de Postgres compitiendo por el mismo puerto (ej. una instalación nativa y un contenedor Docker usando ambas el puerto `5432`).
Puerto `5432` ocupado
Si ya tienes Postgres instalado localmente además de usar Docker, el `docker-compose.yml` de este proyecto mapea la DB de Docker al puerto `5433` del host precisamente para evitar este conflicto.
Cambios en el código no se reflejan en Docker
Confirma que el volumen `.:/app` esté montado en `docker-compose.yml` y que no tengas `node\_modules` corrompiendo el montaje — usa `docker compose up --build` para forzar una reconstrucción limpia si es necesario.
---
Notas para el equipo
Nunca subir `.env` al repositorio (debe estar en `.gitignore`).
Cada integrante del equipo debe crear su propio `.env` local a partir de `.env.example`.
Al modificar `prisma/schema.prisma`, correr las migraciones y avisar al equipo para que las apliquen también.