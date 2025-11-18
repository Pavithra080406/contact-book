// contact-book app.js
const STORAGE_KEY = 'simpleContacts_v1';

// Utilities
function loadContacts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed parsing contacts', e);
    return [];
  }
}

function saveContacts(contacts) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  } catch (e) {
    console.error('Failed saving contacts', e);
  }
}

function uid() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,8);
}

// DOM helpers
const contactForm = document.getElementById('contactForm');
const nameInput = document.getElementById('name');
const phoneInput = document.getElementById('phone');
const emailInput = document.getElementById('email');
const contactListEl = document.getElementById('contactList');
const searchInput = document.getElementById('searchInput');

let contacts = loadContacts();

// Render functions
function renderContacts(list) {
  contactListEl.innerHTML = '';
  if (!list || list.length === 0) {
    contactListEl.innerHTML = '<div class="empty">No contacts yet. Add one using the form above.</div>';
    return;
  }

  list.forEach(c => {
    const el = document.createElement('div');
    el.className = 'contact';
    el.dataset.id = c.id;

    // Left: avatar + info
    const left = document.createElement('div');
    left.className = 'left';

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    // initials
    const initials = (c.name || '').split(' ').map(s => s[0] || '').join('').slice(0,2).toUpperCase();
    avatar.textContent = initials || '?';

    const info = document.createElement('div');
    info.className = 'info';
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = c.name;
    const detail = document.createElement('div');
    detail.className = 'detail';
    detail.textContent = `☎ ${c.phone} • ✉ ${c.email}`;

    info.appendChild(name);
    info.appendChild(detail);
    left.appendChild(avatar);
    left.appendChild(info);

    // Right: actions
    const actions = document.createElement('div');
    actions.className = 'actions';

    const viewBtn = document.createElement('button');
    viewBtn.className = 'btn-ghost small';
    viewBtn.textContent = 'View';

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-danger small';
    delBtn.textContent = 'Delete';

    // View shows a quick alert with full details (or could expand)
    viewBtn.addEventListener('click', () => {
      alert(`Name: ${c.name}\nPhone: ${c.phone}\nEmail: ${c.email}`);
    });

    delBtn.addEventListener('click', () => {
      const ok = confirm(`Delete contact "${c.name}"?`);
      if (!ok) return;
      deleteContact(c.id);
    });

    actions.appendChild(viewBtn);
    actions.appendChild(delBtn);

    el.appendChild(left);
    el.appendChild(actions);
    contactListEl.appendChild(el);
  });
}

// CRUD operations
function addContact({name, phone, email}) {
  const trimmedName = (name || '').trim();
  const trimmedPhone = (phone || '').trim();
  const trimmedEmail = (email || '').trim();

  if (!trimmedName) {
    alert('Name is required.');
    return false;
  }
  // Basic phone validation (digits, +, -, spaces)
  const phoneClean = trimmedPhone.replace(/[\s\-()+]/g,'');
  if (!/^\d{6,15}$/.test(phoneClean)) {
    alert('Enter a valid phone number (6-15 digits).');
    return false;
  }
  // Basic email validation
  if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
    alert('Enter a valid email address.');
    return false;
  }

  const newContact = {
    id: uid(),
    name: trimmedName,
    phone: trimmedPhone,
    email: trimmedEmail,
    createdAt: Date.now()
  };
  contacts.push(newContact);
  saveContacts(contacts);
  renderContacts(filterContacts(searchInput.value));
  return true;
}

function deleteContact(id) {
  contacts = contacts.filter(c => c.id !== id);
  saveContacts(contacts);
  renderContacts(filterContacts(searchInput.value));
}

function filterContacts(query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return contacts.slice().sort((a,b) => b.createdAt - a.createdAt);
  return contacts.filter(c => c.name.toLowerCase().includes(q)).sort((a,b) => b.createdAt - a.createdAt);
}

// Event wiring
contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const ok = addContact({
    name: nameInput.value,
    phone: phoneInput.value,
    email: emailInput.value
  });
  if (ok) {
    contactForm.reset();
    nameInput.focus();
  }
});

searchInput.addEventListener('input', (e) => {
  const q = e.target.value;
  const filtered = filterContacts(q);
  renderContacts(filtered);
});

// Initial render
renderContacts(contacts);