'use strict';
const $ = id => document.getElementById(id);
let duration, deadline, remaining, interval;
let state = 'setup';
let audio;
let sound = false;

function chime() {
  if (!sound) return;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  const now = audio.currentTime;
  tone.frequency.value = 660;
  tone.frequency.setValueAtTime(880, now + .12);
  volume.gain.setValueAtTime(.08, now);
  volume.gain.exponentialRampToValueAtTime(.001, now + .45);
  tone.connect(volume).connect(audio.destination);
  tone.start();
  tone.stop(now + .45);
}

$('sound').onclick = () => {
  if (!sound) {
    if (!window.AudioContext) {
      $('sound').textContent = 'Som indisponível';
      $('sound').disabled = true;
      return;
    }
    if (!audio) audio = new AudioContext();
    audio.resume();
  }
  sound = !sound;
  $('sound').setAttribute('aria-pressed', sound);
  $('sound').textContent = sound ? 'Som ligado' : 'Som desligado';
  chime();
};

function format(seconds) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2,'0')).join(':');
}

function finish(won) {
  if (won) window.iaEvent?.('sprint_complete');
  clearInterval(interval);
  state = 'result';
  $('play').hidden = true;
  $('status').textContent = '';
  $('result').hidden = false;
  $('stars').hidden = !won;
  const elapsed = Math.floor((duration - remaining) / 1000);
  $('summary').textContent = won ? 'Você venceu o sprint!' :
    elapsed ? 'Tempo de foco: ' + format(elapsed) : 'Você deu o primeiro passo.';
  $('message').textContent = won
    ? 'Você dedicou ' + duration / 60000 + ' minutos à tarefa. Mesmo que ainda falte algo, esse tempo já conta.'
    : 'Começar já é um avanço. Volte quando fizer sentido para você.';
  $('summary').focus();
  if (won) chime();
}

// O intervalo só redesenha a tela. Abas em segundo plano podem atrasar os disparos.
function tick() {
  if (state !== 'running') return;
  remaining = Math.max(0, deadline - Date.now());
  $('clock').textContent = format(Math.ceil(remaining / 1000));
  $('energy').value = 100 * remaining / duration;
  if (!remaining) finish(true);
}

function run(message) {
  state = 'running';
  deadline = Date.now() + remaining;
  $('pause').textContent = 'Pausar';
  $('status').textContent = message;
  interval = setInterval(tick, 250);
  tick();
}

function start() {
  $('intro').hidden = $('setup').hidden = $('result').hidden = true;
  $('play').hidden = false;
  $('goal').textContent = $('task').value.trim();
  const step = $('step').value.trim();
  $('first').textContent = step ? 'Primeiro passo: ' + step : '';
  duration = remaining = Number($('setup').elements.minutes.value) * 60000;
  run('Sprint de ' + duration / 60000 + ' minutos iniciado.');
  $('pause').focus();
}

$('task').oninput = () => $('task').setCustomValidity('');
$('setup').onsubmit = event => {
  event.preventDefault();
  if (!$('task').value.trim()) {
    $('task').setCustomValidity('Digite o nome da tarefa.');
    $('task').reportValidity();
    return;
  }
  start();
};

$('pause').onclick = () => {
  if (state === 'paused') return run('Sprint retomado.');
  tick();
  if (state !== 'running') return;
  clearInterval(interval);
  state = 'paused';
  $('pause').textContent = 'Retomar';
  $('status').textContent = 'Pausa. Tempo restante: ' + $('clock').textContent;
};
$('stop').onclick = () => {
  tick();
  if (state === 'running' || state === 'paused') finish(false);
};
$('again').onclick = start;

function reset() {
  clearInterval(interval);
  state = 'setup';
  $('setup').reset();
  $('task').setCustomValidity('');
  $('goal').textContent = $('first').textContent = $('status').textContent = '';
  $('intro').hidden = $('setup').hidden = false;
  $('play').hidden = $('result').hidden = true;
}
$('other').onclick = () => {
  reset();
  $('task').focus();
};
document.addEventListener('visibilitychange', tick);
window.addEventListener('pagehide', reset);
