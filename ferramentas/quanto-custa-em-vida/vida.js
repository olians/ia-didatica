'use strict';
const $ = id => document.getElementById(id);
const number = new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 2});
const money = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});
let hourly = false;
let timeout;

// Aceita 1.234,56, 1234,56 e o ponto decimal de alguns teclados.
function read(id) {
  const text = $(id).value.trim();
  if (!/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$|^\d+\.\d{1,2}$/.test(text)) return NaN;
  const value = Number(/\.\d{1,2}$/.test(text) ? text : text.replaceAll('.', '').replace(',', '.'));
  return value <= Number.MAX_SAFE_INTEGER / 100 ? value : NaN;
}

function sync(id) {
  const value = read(id);
  const slider = $(id + 'Range');
  const base = id === 'price' ? 2000 : hourly ? 100 : 15000;
  if (Number.isFinite(value) && value > Number(slider.max)) slider.max = Math.max(base, Math.ceil(value * 1.25));
  slider.value = Number.isFinite(value) ? value : 0;
  slider.setAttribute('aria-valuetext', Number.isFinite(value) ? money.format(value) : 'Sem valor');
}

function announce(text) {
  clearTimeout(timeout);
  timeout = setTimeout(() => $('announcement').textContent = text, 450);
}

function amount(value) {
  return value > 0 && value < .01 ? 'menos de 0,01' : number.format(value);
}

function update() {
  const price = read('price');
  const income = read('income');
  const hours = read('hours');
  const days = read('days');
  const checks = [
    ['price', price >= 0, 'Informe um preço igual ou maior que zero. Exemplo: 150,50.'],
    ['income', income > 0, 'Informe uma renda maior que zero.'],
    ['hours', hours > 0 && hours <= 24, 'Informe mais de zero e até 24 horas por dia.'],
    ['days', Number.isInteger(days) && days >= 1 && days <= 31, 'Informe de 1 a 31 dias inteiros por mês.']
  ];
  for (const [id, valid] of checks) {
    $(id).setAttribute('aria-invalid', !valid && $(id).value !== '');
  }
  const error = checks.find(([id, valid]) => !valid && $(id).value !== '') || checks.find(([, valid]) => !valid);
  $('comparison').hidden = Boolean(error);
  if (error) {
    $('headline').textContent = !$('price').value && !$('income').value && error[0] === 'price'
      ? 'Informe o preço e a renda para ver o tempo de trabalho.' : error[2];
    $('workdays').textContent = $('share').textContent = '—';
    $('annual').textContent = '';
    $('arc').setAttribute('stroke-dasharray', '0 100');
    announce($('headline').textContent);
    return;
  }

  const monthly = hourly ? income * hours * days : income;
  const fraction = price / monthly;
  const time = fraction * days * hours;
  const percent = fraction * 100;
  const duration = document.createElement('strong');
  duration.textContent = amount(time) + (number.format(time) === '1' ? ' hora' : ' horas');
  $('headline').replaceChildren('Esse valor equivale a cerca de ', duration, ' de trabalho.');
  $('workdays').textContent = amount(fraction * days) + (number.format(fraction * days) === '1' ? ' dia' : ' dias');
  $('share').textContent = amount(percent) + '%';
  $('arc').setAttribute('stroke-dasharray', Math.min(100, percent) + ' 100');
  $('annual').textContent = money.format(price * 12);
  announce([$('headline').textContent, $('workdays').textContent + ' de trabalho',
    $('share').textContent + ' da renda mensal', $('comparison').querySelector('p').textContent].join('. '));
}

for (const id of ['price','income']) {
  $(id).oninput = () => { sync(id); update(); };
  const slider = $(id + 'Range');
  slider.oninput = () => {
    $(id).value = slider.value.replace('.', ',');
    sync(id);
    update();
  };
}
$('hours').oninput = $('days').oninput = update;

function mode(byHour) {
  if (hourly !== byHour) $('income').value = '';
  hourly = byHour;
  $('month').setAttribute('aria-pressed', !hourly);
  $('hour').setAttribute('aria-pressed', hourly);
  $('incomeLabel').textContent = hourly ? 'Renda por hora (R$)' : 'Renda mensal (R$)';
  $('income').placeholder = hourly ? 'Ex. 25,00' : 'Ex. 4.400';
  $('incomeRange').max = hourly ? 100 : 15000;
  $('incomeRange').setAttribute('aria-label', hourly ? 'Ajustar renda por hora em reais' : 'Ajustar renda mensal em reais');
  sync('income');
  update();
}
$('month').onclick = () => mode(false);
$('hour').onclick = () => mode(true);

function reset() {
  $('price').value = $('income').value = '';
  $('hours').value = '8';
  $('days').value = '22';
  $('priceRange').max = 2000;
  sync('price');
  mode(false);
}
$('clear').onclick = () => { reset(); $('price').focus(); };
window.addEventListener('pagehide', reset);
reset();
