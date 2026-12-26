const $ = (id) => document.getElementById(id);
const form = $('form');
let editingId = null;

async function api(url, method = 'GET', body) {
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

const show = (text) => { $('message').textContent = text; };

function button(label, onClick) {
  const el = document.createElement('button');
  el.textContent = label;
  el.onclick = () => Promise.resolve(onClick()).catch((err) => show(err.message));
  return el;
}

async function load() {
  const list = await api(`/api/employees?search=${encodeURIComponent($('search').value)}`);
  $('rows').replaceChildren(...list.map((emp) => {
    const tr = document.createElement('tr');
    // textContent keeps user input from being treated as HTML
    for (const key of ['name', 'email', 'department', 'position']) tr.insertCell().textContent = emp[key];
    tr.insertCell().append(
      button('Edit', () => {
        editingId = emp.id;
        for (const key of ['name', 'email', 'department', 'position']) form.elements[key].value = emp[key];
        $('save').textContent = 'Update';
      }),
      button('Delete', async () => {
        if (!confirm(`Delete ${emp.name}?`)) return;
        await api(`/api/employees/${emp.id}`, 'DELETE');
        form.reset();
        await load();
      }),
    );
    return tr;
  }));
}

form.onsubmit = async (event) => {
  event.preventDefault();
  try {
    const url = editingId ? `/api/employees/${editingId}` : '/api/employees';
    await api(url, editingId ? 'PUT' : 'POST', Object.fromEntries(new FormData(form)));
    form.reset();
    show('Saved');
    await load();
  } catch (err) {
    show(err.message);
  }
};
form.onreset = () => { editingId = null; $('save').textContent = 'Add'; };
$('search').oninput = () => load().catch((err) => show(err.message));
load().catch((err) => show(err.message));
