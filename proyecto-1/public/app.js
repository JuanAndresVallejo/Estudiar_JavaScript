// Proyecto 1 - Frontend
// Esta app consume JSON Server con fetch (promesas) usando async/await.
// Endpoints principales:
//   GET    /users      -> lista usuarios
//   POST   /users      -> crea usuario
//   PUT    /users/:id  -> reemplaza usuario
//   PATCH  /users/:id  -> actualiza campos parciales
//   DELETE /users/:id  -> elimina usuario

const userList = document.getElementById('userList');
const userForm = document.getElementById('userForm');
const currentRoleSelect = document.getElementById('currentRole');
const reloadBtn = document.getElementById('reloadBtn');
const cancelBtn = document.getElementById('cancelBtn');
const formHint = document.getElementById('formHint');
const searchInput = document.getElementById('searchInput');
const pageSizeSelect = document.getElementById('pageSize');
const prevPageBtn = document.getElementById('prevPage');
const nextPageBtn = document.getElementById('nextPage');
const pageInfo = document.getElementById('pageInfo');

const userIdInput = document.getElementById('userId');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const roleInput = document.getElementById('role');

// URL base de la API. Como el frontend se sirve desde JSON Server,
// usamos una ruta relativa para evitar problemas de CORS.
const API_URL = '/users';

// Promesa simple para demostrar uso de Promises con async/await.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Estado simple para busqueda y paginacion.
let currentPage = 1;
let totalPages = 1;
let currentSearch = '';

// Obtiene el rol seleccionado (admin o user) para simular permisos.
const getCurrentRole = () => currentRoleSelect.value;

// Limpia el formulario y sale del modo edicion.
function resetForm() {
  userIdInput.value = '';
  userForm.reset();
  formHint.textContent = '';
}

// Validaciones basicas para el formulario.
function validatePayload(payload) {
  const errors = [];
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!payload.name || payload.name.length < 3) {
    errors.push('El nombre debe tener al menos 3 caracteres.');
  }

  if (!emailRegex.test(payload.email)) {
    errors.push('El email no tiene un formato valido.');
  }

  if (!['admin', 'user'].includes(payload.role)) {
    errors.push('El rol debe ser admin o user.');
  }

  return errors;
}

// Verifica si el email ya existe (para evitar duplicados).
async function isEmailTaken(email, currentId = null) {
  const res = await fetch(`${API_URL}?email=${encodeURIComponent(email)}`);
  const users = await res.json();

  if (users.length === 0) return false;
  if (currentId && users.some((u) => u.id === Number(currentId))) return false;

  return true;
}

// Renderiza la lista de usuarios en pantalla.
function renderUsers(users) {
  const role = getCurrentRole();
  userList.innerHTML = '';

  if (users.length === 0) {
    userList.innerHTML = '<li class="text-slate-500">No hay usuarios.</li>';
    return;
  }

  users.forEach((user) => {
    const li = document.createElement('li');
    li.className = 'p-3 border rounded flex items-center justify-between';

    const info = document.createElement('div');
    info.innerHTML = `
      <p class="font-semibold">${user.name}</p>
      <p class="text-sm text-slate-600">${user.email}</p>
      <span class="inline-block mt-1 text-xs px-2 py-0.5 rounded bg-slate-100">${user.role}</span>
    `;

    const actions = document.createElement('div');
    actions.className = 'flex gap-2';

    // Boton editar (disponible para todos en esta demo)
    const editBtn = document.createElement('button');
    editBtn.className = 'border px-3 py-1 rounded';
    editBtn.textContent = 'Editar';
    editBtn.addEventListener('click', () => fillForm(user));

    actions.appendChild(editBtn);

    // Boton eliminar (solo admin)
    if (role === 'admin') {
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'bg-red-600 text-white px-3 py-1 rounded';
      deleteBtn.textContent = 'Eliminar';
      deleteBtn.addEventListener('click', () => deleteUser(user.id));
      actions.appendChild(deleteBtn);
    }

    li.appendChild(info);
    li.appendChild(actions);
    userList.appendChild(li);
  });
}

// Trae usuarios (GET) usando async/await.
async function fetchUsers() {
  userList.innerHTML = '<li class="text-slate-500">Cargando...</li>';

  // Ejemplo de promesa: esperamos un poco para mostrar el estado de carga.
  await sleep(300);

  const params = new URLSearchParams();
  params.set('_page', currentPage);
  params.set('_limit', pageSizeSelect.value);

  if (currentSearch) {
    // JSON Server soporta q= para busqueda en varios campos.
    params.set('q', currentSearch);
  }

  const res = await fetch(`${API_URL}?${params.toString()}`);
  const users = await res.json();

  const total = Number(res.headers.get('X-Total-Count')) || users.length;
  totalPages = Math.max(1, Math.ceil(total / Number(pageSizeSelect.value)));
  pageInfo.textContent = `Pagina ${currentPage} de ${totalPages}`;

  renderUsers(users);
}

// Crea un usuario (POST).
async function createUser(payload) {
  await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

// Reemplaza un usuario completo (PUT).
async function updateUser(id, payload) {
  await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

// Actualiza solo algunos campos (PATCH). Ejemplo opcional.
async function patchUser(id, partialPayload) {
  await fetch(`${API_URL}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(partialPayload),
  });
}

// Elimina un usuario (DELETE).
async function deleteUser(id) {
  const role = getCurrentRole();
  if (role !== 'admin') {
    alert('Solo admin puede eliminar.');
    return;
  }

  await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  await fetchUsers();
}

// Rellena el formulario con datos para editar.
function fillForm(user) {
  userIdInput.value = user.id;
  nameInput.value = user.name;
  emailInput.value = user.email;
  roleInput.value = user.role;
  formHint.textContent = `Editando a ID ${user.id}.`;
}

// Envia el formulario (POST o PUT segun corresponda).
userForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    role: roleInput.value,
  };

  const errors = validatePayload(payload);
  if (errors.length > 0) {
    formHint.textContent = errors.join(' ');
    return;
  }

  const emailTaken = await isEmailTaken(payload.email, userIdInput.value || null);
  if (emailTaken) {
    formHint.textContent = 'El email ya esta registrado.';
    return;
  }

  if (userIdInput.value) {
    await updateUser(userIdInput.value, { id: Number(userIdInput.value), ...payload });
  } else {
    await createUser(payload);
  }

  resetForm();
  await fetchUsers();
});

// Cancelar edicion.
cancelBtn.addEventListener('click', resetForm);

// Recargar lista.
reloadBtn.addEventListener('click', fetchUsers);

// Busqueda con debounce simple.
let searchTimer = null;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    currentSearch = searchInput.value.trim();
    currentPage = 1;
    fetchUsers();
  }, 300);
});

// Cambio de tamano de pagina.
pageSizeSelect.addEventListener('change', () => {
  currentPage = 1;
  fetchUsers();
});

// Paginacion.
prevPageBtn.addEventListener('click', () => {
  if (currentPage > 1) {
    currentPage -= 1;
    fetchUsers();
  }
});

nextPageBtn.addEventListener('click', () => {
  if (currentPage < totalPages) {
    currentPage += 1;
    fetchUsers();
  }
});

// Al cambiar el rol simulado, re-renderizamos.
currentRoleSelect.addEventListener('change', fetchUsers);

// Carga inicial.
fetchUsers();

// NOTA: patchUser() no se usa desde la UI, pero queda como ejemplo de PATCH.
// Puedes probarlo desde la consola del navegador:
//   patchUser(1, { role: 'admin' })
