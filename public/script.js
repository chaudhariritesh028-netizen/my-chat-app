const socket = io();

let username = '';
const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140', '#30cfd0'];

// Username modal handling
const modal = document.getElementById('username-modal');
const usernameInput = document.getElementById('username-input');
const usernameSubmit = document.getElementById('username-submit');

usernameSubmit.addEventListener('click', setUsername);
usernameInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') setUsername();
});

function setUsername() {
  const name = usernameInput.value.trim();
  if (name.length > 0) {
    username = name;
    modal.classList.add('hidden');
    socket.emit('user joined', username);
  }
}

// Chat functionality
const form = document.getElementById('form');
const input = document.getElementById('input');
const messages = document.getElementById('messages');
const onlineUsers = document.getElementById('online-users');

form.addEventListener('submit', function(e) {
  e.preventDefault();
  if (input.value && username) {
    const messageData = {
      username: username,
      message: input.value,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };
    socket.emit('chat message', messageData);
    input.value = '';
  }
});

// Receive messages
socket.on('chat message', function(data) {
  if (data.type === 'system') {
    addSystemMessage(data.message);
  } else {
    addUserMessage(data);
  }
  messages.scrollTop = messages.scrollHeight;
});

// Online users count
socket.on('user count', function(count) {
  onlineUsers.textContent = `${count} Online`;
});

function addUserMessage(data) {
  const item = document.createElement('li');
  item.className = 'message-item';
  
  const avatarColor = colors[Math.abs(hashCode(data.username)) % colors.length];
  const initial = data.username.charAt(0).toUpperCase();
  
  item.innerHTML = `
    <div class="avatar" style="background: ${avatarColor}">${initial}</div>
    <div class="message-content">
      <div class="message-header">
        <span class="username">${escapeHtml(data.username)}</span>
        <span class="timestamp">${data.timestamp}</span>
      </div>
      <div class="message-text">${escapeHtml(data.message)}</div>
    </div>
  `;
  
  messages.appendChild(item);
}

function addSystemMessage(text) {
  const item = document.createElement('div');
  item.className = 'system-message';
  item.textContent = text;
  messages.appendChild(item);
}

// Helper functions
function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hash;
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}
