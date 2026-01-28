# Proyecto 1: JSON Server + CRUD + Roles (Frontend en HTML/CSS/JS + Tailwind)

## Que es este proyecto
Aplicacion web sencilla para demostrar:
- JSON Server como API REST falsa.
- CRUD completo de usuarios.
- Manejo de roles (admin y user) en el front.
- Uso de async/await y Promesas.
- Uso de metodos HTTP (GET, POST, PUT, PATCH, DELETE) con explicacion.
- Validaciones basicas (nombre, email, rol, email unico).
- Busqueda y paginacion en el listado.

## Que hace
- Lista usuarios desde la API.
- Permite crear y editar usuarios.
- Permite eliminar usuarios solo si el rol activo es admin (simulado en el front).
- Muestra una seccion explicando los metodos HTTP usados.
- Permite buscar por nombre o email, y paginar resultados.

## Como lo hace
- JSON Server expone endpoints REST en `http://localhost:3000`.
- El frontend se sirve desde la carpeta `public` del mismo servidor.
- El front usa `fetch` (Promesas) con `async/await` para consumir `/users`.
- El rol activo se selecciona con un `select` y controla la UI.
- La busqueda usa `q=texto` y la paginacion usa `_page` y `_limit`.

## Requisitos
- Node.js 18+ (recomendado)

## Como correrlo
1. Instala dependencias:
   ```
   npm install
   ```
2. Inicia JSON Server:
   ```
   npm run start
   ```
3. Abre en el navegador:
   ```
   http://localhost:3000
   ```

## Estructura del proyecto
- `db.json`: datos de usuarios.
- `public/index.html`: interfaz con Tailwind.
- `public/app.js`: logica del CRUD, Promesas y async/await.

## Notas
- El rol se simula en el front (no hay autenticacion real en este proyecto).
- Puedes editar el archivo `db.json` para agregar usuarios iniciales.
- Para pruebas de paginacion, agrega mas usuarios en `db.json`.
