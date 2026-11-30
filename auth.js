import { createClient } from '@supabase/supabase-js';

const $ = s => document.querySelector(s);
const config = window.SONGLOUD_CONFIG || {};
let client = null, mode = 'signin', user = null;
const message = text => { $('#authMessage').textContent = text; };
const configured = () => /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(config.supabaseUrl || '') && !!config.supabasePublishableKey;
function setMode(next) {
  mode = next;
  $('#authTitle').textContent = mode === 'signin' ? 'Войти в SongLoud' : 'Создать аккаунт';
  $('#authSubmit').textContent = mode === 'signin' ? 'Войти' : 'Зарегистрироваться';
  $('#authPassword').autocomplete = mode === 'signin' ? 'current-password' : 'new-password';
  $('#signInTab').classList.toggle('selected', mode === 'signin');
  $('#signUpTab').classList.toggle('selected', mode === 'signup');
  message('');
}
function updateUser(next) {
  user = next;
  $('#accountButton').textContent = user ? 'Аккаунт' : 'Войти';
  $('#authForm').hidden = !!user;
  $('#authTabs').hidden = !!user;
  $('#authProfile').hidden = !user;
  $('#accountEmail').textContent = user?.email || '';
  $('#authTitle').textContent = user ? 'Мой аккаунт' : (mode === 'signin' ? 'Войти в SongLoud' : 'Создать аккаунт');
  $('#authDescription').textContent = user ? 'Твой профиль SongLoud.' : 'Войди или создай аккаунт с помощью электронной почты.';
}
if (configured()) {
  client = createClient(config.supabaseUrl, config.supabasePublishableKey);
  client.auth.onAuthStateChange((_event, session) => updateUser(session?.user || null));
  client.auth.getSession().then(({ data, error }) => { if (!error) updateUser(data.session?.user || null); });
}
$('#accountButton').addEventListener('click', () => {
  $('#authModal').hidden = false;
  message(client ? '' : 'Регистрация пока не настроена. Укажи URL проекта и публичный ключ Supabase в config.js.');
});
$('#signInTab').onclick = () => setMode('signin');
$('#signUpTab').onclick = () => setMode('signup');
$('#authForm').onsubmit = async event => {
  event.preventDefault();
  if (!client) { message('Сначала настрой Supabase в config.js.'); return; }
  const email = $('#authEmail').value.trim(), password = $('#authPassword').value;
  const button = $('#authSubmit'); button.disabled = true; message('Подожди немного…');
  try {
    const result = mode === 'signup'
      ? await client.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + window.location.pathname } })
      : await client.auth.signInWithPassword({ email, password });
    if (result.error) {
      message('Не удалось выполнить запрос: ' + result.error.message);
    } else if (mode === 'signup' && !result.data.session) {
      message('Если регистрация доступна, проверь почту и подтверди адрес, затем войди.');
      $('#authPassword').value = '';
    } else {
      $('#authPassword').value = ''; message('Готово!');
    }
  } catch { message('Не удалось связаться с сервером. Проверь подключение и настройки Supabase.'); }
  finally { button.disabled = false; }
};
$('#signOut').onclick = async () => {
  if (!client) return;
  const { error } = await client.auth.signOut();
  message(error ? 'Не удалось выйти: ' + error.message : 'Ты вышел из аккаунта.');
};
