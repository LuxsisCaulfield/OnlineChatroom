// Simple full-stack login + chat demo
// 1) Install: npm init -y && npm install express
// 2) Run: node server.js
// 3) Open: http://localhost:3000

const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory stores (reset when server restarts)
const users = {}; // { username: { password } }
const messages = []; // { user, text, time }

// --- HTML UI (single-file front-end served by backend) ---
const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Mini Login Chat</title>
  <style>
    body { font-family: sans-serif; background:#0f1220; color:#eee; display:flex; justify-content:center; }
    .card { width: 400px; margin-top:40px; background:#171a2b; padding:16px; border-radius:12px; box-shadow:0 10px 30px rgba(0,0,0,.4); }
    h2 { margin-top:0; }
    input, button { width:100%; padding:8px; margin:6px 0; border-radius:8px; border:none; }
    button { background:#6c7cff; color:white; cursor:pointer; }
    #chat { display:none; }
    #messages { height:200px; overflow-y:auto; background:#0f1220; padding:8px; border-radius:8px; }
    .msg { margin-bottom:6px; }
    .time { color:#888; font-size:0.8em; }
  </style>
</head>
<body>
  <div class="card">
    <div id="auth">
      <h2>Login / Register</h2>
      <input id="user" placeholder="Username" />
      <input id="pass" placeholder="Password" type="password" />
      <button onclick="register()">Register</button>
      <button onclick="login()">Login</button>
      <p id="authMsg"></p>
    </div>

    <div id="chat">
      <h2>Chat Room</h2>
      <div id="messages"></div>
      <input id="text" placeholder="Type a message..." />
      <button onclick="sendMsg()">Send</button>
      <button onclick="logout()">Logout</button>
    </div>
  </div>

<script>
let currentUser = null;

async function register() {
  const username = user.value;
  const password = pass.value;
  const res = await fetch('/register', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({username,password}) });
  const data = await res.json();
  authMsg.textContent = data.message;
}

async function login() {
  const username = user.value;
  const password = pass.value;
  const res = await fetch('/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({username,password}) });
  const data = await res.json();
  if (data.ok) {
    currentUser = username;
    auth.style.display = 'none';
    chat.style.display = 'block';
    loadMessages();
  } else {
    authMsg.textContent = data.message;
  }
}

async function loadMessages() {
  const res = await fetch('/messages');
  const data = await res.json();
  messagesDiv = document.getElementById('messages');
  messagesDiv.innerHTML = '';
  data.forEach(m => {
    const div = document.createElement('div');
    div.className = 'msg';
    div.innerHTML = '<b>' + m.user + '</b>: ' + m.text + ' <span class="time">(' + new Date(m.time).toLocaleTimeString() + ')</span>';
    messagesDiv.appendChild(div);
  });
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

async function sendMsg() {
  const text = document.getElementById('text').value;
  if (!text) return;
  await fetch('/send', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ user: currentUser, text }) });
  document.getElementById('text').value = '';
  loadMessages();
}

function logout() {
  currentUser = null;
  chat.style.display = 'none';
  auth.style.display = 'block';
}

setInterval(() => {
  if (currentUser) loadMessages();
}, 3000);
</script>
</body>
</html>`;

// --- Routes ---
app.get('/', (req, res) => res.send(html));

app.post('/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.json({ message: 'Missing fields' });
  if (users[username]) return res.json({ message: 'User already exists' });
  users[username] = { password };
  res.json({ message: 'Registered! You can now login.' });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!users[username] || users[username].password !== password) {
    return res.json({ ok:false, message:'Invalid login' });
  }
  res.json({ ok:true });
});

app.get('/messages', (req, res) => {
  res.json(messages);
});

app.post('/send', (req, res) => {
  const { user, text } = req.body;
  if (!user || !text) return res.json({ ok:false });
  messages.push({ user, text, time: Date.now() });
  res.json({ ok:true });
});

app.listen(PORT, () => {
  console.log('Server running on http://localhost:' + PORT);
});
