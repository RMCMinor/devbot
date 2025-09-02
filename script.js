/* DevBot: always replies with exactly "Code it yourself" */
(function () {
  const $ = (q, el = document) => el.querySelector(q);
  const chat = $('#chat');
  const form = $('#composer');
  const input = $('#prompt');
  const sendBtn = $('#send');
  const clearBtn = $('#clearChat');
  const themeBtn = $('#themeToggle');

  // Apply saved theme if present
  const savedTheme = localStorage.getItem('devbot:theme');
  if (savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);

  // Focus textarea on load
  window.addEventListener('DOMContentLoaded', () => input && input.focus());

  // Theme toggle + shortcuts
  function toggleTheme() {
    const root = document.documentElement;
    const current = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', current);
    localStorage.setItem('devbot:theme', current);
  }
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
  document.addEventListener('keydown', (e) => {
    if (e.altKey && (e.key === 't' || e.key === 'T')) toggleTheme();
    if (e.altKey && (e.key === 'k' || e.key === 'K')) clearAll();
  });

  // Helpers
  const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const escapeHtml = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

  // Minimal Markdown-like rendering (inline `code` and ```fences```)
  function renderText(text) {
    const parts = text.split(/```/g);
    let html = '';
    parts.forEach((part, i) => {
      if (i % 2 === 1) {
        const code = escapeHtml(part.trim());
        html += `<pre><button class="copy" title="Copy code" aria-label="Copy code">Copy</button><code>${code}</code></pre>`;
      } else {
        const escaped = escapeHtml(part).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br/>');
        if (escaped) html += `<p>${escaped}</p>`;
      }
    });
    return html || '<p></p>';
  }

  function addMessage(role, text, asHtml = false) {
    const msg = document.createElement('article');
    msg.className = `message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = `avatar ${role}`;
    avatar.textContent = role === 'user' ? 'U' : 'B';

    const bubble = document.createElement('div');
    bubble.className = 'bubble';

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.innerHTML = `<span class="role">${role === 'user' ? 'you' : 'devbot'}</span><span class="time">${now()}</span>`;

    const textEl = document.createElement('div');
    textEl.className = 'text';
    textEl[asHtml ? 'innerHTML' : 'textContent'] = asHtml ? renderText(text) : text;

    bubble.appendChild(meta);
    bubble.appendChild(textEl);
    msg.appendChild(avatar);
    msg.appendChild(bubble);
    chat.appendChild(msg);
    chat.scrollTop = chat.scrollHeight;
  }

  // Greeting
  addMessage('bot', 'Ask me to code anything!');

  // Submit behavior
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = (input.value || '').trim();
    if (!text) return;

    addMessage('user', text, true);
    input.value = '';

    // Always reply with fixed phrase
    sendBtn.disabled = true;
    setTimeout(() => {
      addMessage('bot', 'Code it yourself dumbass');
      sendBtn.disabled = false;
      input.focus();
    }, 300);
  });

  // Enter to send, Shift+Enter newline + auto-grow
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit();
    }
    // Auto-grow after keystroke
    setTimeout(() => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 220) + 'px';
    }, 0);
  });

  // Copy code buttons in rendered messages
  chat.addEventListener('click', async (e) => {
    const btn = e.target.closest('button.copy');
    if (!btn) return;
    const pre = btn.closest('pre');
    const code = pre && pre.querySelector('code');
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code.textContent);
      btn.textContent = 'Copied';
      setTimeout(() => (btn.textContent = 'Copy'), 1200);
    } catch {
      btn.textContent = 'Failed';
      setTimeout(() => (btn.textContent = 'Copy'), 1200);
    }
  });

  // Clear chat
  function clearAll() { chat.innerHTML = ''; }
  if (clearBtn) clearBtn.addEventListener('click', clearAll);
})();
