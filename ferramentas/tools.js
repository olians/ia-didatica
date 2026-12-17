'use strict';

const get = id => document.getElementById(id);
const statusText = message => { get('status').textContent = message; };

function download(blob, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  document.dispatchEvent(new Event('ia-export'));
  window.iaEvent?.(name.endsWith('.pdf') ? 'pdf_download' : 'image_download');
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

function encode(canvas, type) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob && blob.type === type ? resolve(blob) : reject(Error()), type, 0.91);
  });
}

async function loadPhoto(file) {
  const photo = new Image();
  const url = URL.createObjectURL(file);
  try {
    photo.src = url;
    await photo.decode();
    return photo;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function paint(photo, canvas, limit, rotation = 0) {
  const landscape = rotation % 2;
  const width = photo.naturalWidth;
  const height = photo.naturalHeight;
  const scale = Math.min(1, limit / Math.max(width, height));
  canvas.width = Math.max(1, Math.round((landscape ? height : width) * scale));
  canvas.height = Math.max(1, Math.round((landscape ? width : height) * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(rotation * Math.PI / 2);
  const w = landscape ? canvas.height : canvas.width;
  const h = landscape ? canvas.width : canvas.height;
  ctx.drawImage(photo, -w / 2, -h / 2, w, h);
  ctx.restore();
  if (!ctx.getImageData(0, 0, 1, 1).data[3]) throw Error();
}

function cover() {
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const boxes = [];
  const mode = get('cover-mode');
  let photo, start, corner, tapPointer, loading = false;
  const pending = () => !!(start || corner || tapPointer !== undefined);
  function draw(extra) {
    if (!photo) return;
    // A imagem exportada contém pixels opacos, não camadas reversíveis.
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000';
    for (const rect of extra ? [...boxes, extra] : boxes) ctx.fillRect(...rect);
    if (corner) {
      const radius = Math.max(4, canvas.width * .012);
      ctx.strokeStyle = '#2449cf';
      ctx.lineWidth = Math.max(2, radius / 3);
      ctx.strokeRect(corner.x - radius, corner.y - radius, radius * 2, radius * 2);
    }
    const info = 'Tarjas aplicadas • ' + boxes.length;
    if (get('info').textContent !== info) get('info').textContent = info;
    get('undo').disabled = get('reset').disabled = get('export').disabled = !boxes.length || pending() || loading;
    get('cover-cancel').hidden = !pending();
  }
  function instructions() {
    get('cover-help').textContent = mode.value === 'drag'
      ? 'Arraste entre os cantos da área que deseja cobrir.'
      : corner ? 'Agora toque ou clique no canto oposto da área.' : 'Toque ou clique no primeiro canto da área a cobrir; depois marque o canto oposto.';
  }
  function clearSelection() {
    const active = start?.id ?? tapPointer;
    start = corner = tapPointer = undefined;
    if (active !== undefined && canvas.hasPointerCapture(active)) canvas.releasePointerCapture(active);
    instructions();
  }
  function cancel() {
    clearSelection();
    draw();
  }
  function replacePhoto(next) {
    photo = next;
    paint(photo, canvas, 4096);
    boxes.length = 0;
    clearSelection();
    get('cover-form-status').textContent = '';
    get('editor').hidden = false;
    draw();
  }
  async function openImage(load) {
    if (loading || (boxes.length && !confirm('Trocar a imagem e descartar as tarjas?'))) return;
    loading = true;
    get('files').disabled = get('cover-example').disabled = true;
    get('editor').hidden = true;
    statusText('Abrindo imagem…');
    try {
      replacePhoto(await load());
      statusText('');
    } catch {
      get('editor').hidden = !photo;
      statusText('Não consegui abrir a imagem. Tente JPG ou PNG.');
    } finally {
      loading = false;
      get('files').disabled = get('cover-example').disabled = false;
      draw();
    }
  }
  get('files').onchange = event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (file) openImage(() => loadPhoto(file));
  };
  get('cover-example').onclick = () => openImage(async () => {
    const example = document.createElement('canvas');
    example.width = 720;
    example.height = 480;
    const c = example.getContext('2d');
    c.fillStyle = '#eef3ff'; c.fillRect(0,0,720,480);
    c.fillStyle = '#17264b'; c.fillRect(0,0,720,92);
    c.fillStyle = '#fff'; c.font = 'bold 30px system-ui'; c.fillText('Exemplo fictício • ficha de estudo',24,55);
    c.fillStyle = '#fff'; c.fillRect(22,112,676,335);
    c.fillStyle = '#17264b'; c.font = '23px system-ui';
    ['Nome: Pessoa de Exemplo','Matrícula: EXEMPLO-000','Contato: exemplo@exemplo.invalid','Atividade: revise as frações.','Orientação: cubra os três primeiros campos.'].forEach((line,i)=>c.fillText(line,42,155+60*i));
    const image = new Image();
    image.src = example.toDataURL('image/png');
    await image.decode();
    return image;
  });
  function point(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(canvas.width, (event.clientX - bounds.left) * canvas.width / bounds.width)),
      y: Math.max(0, Math.min(canvas.height, (event.clientY - bounds.top) * canvas.height / bounds.height)),
      id: event.pointerId
    };
  }
  function rectangle(first, end) {
    const left = Math.floor(Math.min(first.x, end.x));
    const top = Math.floor(Math.min(first.y, end.y));
    return [left, top, Math.ceil(Math.max(first.x, end.x)) - left,
      Math.ceil(Math.max(first.y, end.y)) - top];
  }
  function commit(box) {
    if (box[2] >= 2 && box[3] >= 2) boxes.push(box);
    else statusText('Selecione uma área maior para aplicar a tarja.');
    cancel();
  }
  mode.onchange = () => { statusText(''); cancel(); };
  get('cover-cancel').onclick = cancel;
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && pending()) cancel();
  });
  canvas.onpointerdown = event => {
    if (!photo || loading || start || tapPointer !== undefined || event.button !== 0) return;
    statusText('');
    canvas.setPointerCapture(event.pointerId);
    if (mode.value === 'drag') start = point(event);
    else tapPointer = event.pointerId;
    draw();
  };
  canvas.onpointermove = event => {
    if (start?.id === event.pointerId) draw(rectangle(start, point(event)));
  };
  canvas.onpointerup = event => {
    if (start?.id === event.pointerId) {
      commit(rectangle(start, point(event)));
    } else if (tapPointer === event.pointerId) {
      tapPointer = undefined;
      const end = point(event);
      if (corner) commit(rectangle(corner, end));
      else { corner = end; instructions(); draw(); }
    }
  };
  canvas.onpointercancel = event => {
    if (start?.id === event.pointerId || tapPointer === event.pointerId) cancel();
  };
  canvas.onlostpointercapture = event => {
    if (start?.id === event.pointerId || tapPointer === event.pointerId) cancel();
  };
  get('cover-form').onsubmit = event => {
    event.preventDefault();
    if (!photo || loading) return;
    const fields = ['cover-x','cover-y','cover-w','cover-h'].map(get);
    const [x,y,w,h] = fields.map(field=>field.valueAsNumber);
    const invalid = fields.find(field=>!field.validity.valid);
    if (invalid || x+w>100 || y+h>100) {
      get('cover-form-status').textContent = 'Use valores inteiros válidos de 0 a 100 e mantenha a tarja dentro da imagem.';
      (invalid || (x+w>100 ? fields[2] : fields[3])).focus();
      return;
    }
    const box = rectangle({x:x*canvas.width/100,y:y*canvas.height/100},
      {x:(x+w)*canvas.width/100,y:(y+h)*canvas.height/100});
    if (box[2]<2 || box[3]<2) {
      get('cover-form-status').textContent = 'Aumente a largura ou a altura da tarja.';
      return;
    }
    commit(box);
    get('cover-form-status').textContent = 'Tarja aplicada. Confira o resultado.';
  };
  get('undo').onclick = () => { boxes.pop(); draw(); };
  get('reset').onclick = () => { boxes.length = 0; draw(); };
  get('export').onclick = async () => {
    if (pending() || !boxes.length || loading) return;
    draw();
    try { download(await encode(canvas, 'image/png'), 'print-protegido.png'); }
    catch { statusText('Falha ao salvar a imagem. Tente um print menor.'); }
  };
}

// Cada página referencia uma imagem JPEG e um fluxo de posicionamento.
function makePDF(pages) {
  const parts = [];
  const offsets = [0];
  let length = 0;
  function append(value) {
    parts.push(value);
    length += typeof value === 'string' ? value.length : value.size;
  }
  function object(id, text, stream) {
    offsets[id] = length;
    append(id + ' 0 obj\n' + text + '\n');
    if (stream) {
      append('stream\n');
      append(stream);
      append('\nendstream\n');
    }
    append('endobj\n');
  }
  append('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  const kids = pages.map((_, i) => (3 + 3 * i) + ' 0 R').join(' ');
  object(2, '<< /Type /Pages /Count ' + pages.length + ' /Kids [' + kids + '] >>');
  pages.forEach(({width, height, blob}, i) => {
    const id = 3 + 3 * i;
    const [w, h] = width > height ? [842, 595] : [595, 842];
    const scale = Math.min((w - 24) / width, (h - 24) / height);
    const dx = width * scale, dy = height * scale;
    const matrix = [dx, 0, 0, dy, (w - dx) / 2, (h - dy) / 2].map(n => n.toFixed(3)).join(' ');
    const commands = 'q ' + matrix + ' cm /Photo Do Q';
    object(id, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + w + ' ' + h +
      '] /Resources << /XObject << /Photo ' + (id + 1) + ' 0 R >> >> /Contents ' + (id + 2) + ' 0 R >>');
    object(id + 1, '<< /Type /XObject /Subtype /Image /Width ' + width + ' /Height ' + height +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + blob.size + ' >>', blob);
    object(id + 2, '<< /Length ' + commands.length + ' >>', commands);
  });
  const xref = length;
  append('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
  for (const offset of offsets.slice(1)) append(String(offset).padStart(10, '0') + ' 00000 n \n');
  append('trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
  return new Blob(parts, {type:'application/pdf'});
}

function photos() {
  const pages = [];
  const list = document.querySelector('ol');
  function render() {
    statusText('');
    get('editor').hidden = !pages.length;
    get('info').textContent = pages.length + (pages.length === 1 ? ' página' : ' páginas');
    list.textContent='';
    pages.forEach((page, i) => {
      const row = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = (i + 1) + '. ' + page.file.name;
      const img = new Image();
      img.alt = '';
      img.src = page.url;
      img.style.transform = 'rotate(' + page.rotation * 90 + 'deg)';
      row.append(img, label);
      function action(text, handler, disabled = false) {
        const button = document.createElement('button');
        button.textContent = text;
        button.disabled = disabled;
        button.setAttribute('aria-label', text + ' página ' + (i + 1));
        button.onclick = () => { handler(); render(); };
        row.append(button);
      }
      function move(to) {
        pages.splice(i, 1);
        pages.splice(to, 0, page);
      }
      action('Subir', () => move(i - 1), i === 0);
      action('Descer', () => move(i + 1), i === pages.length - 1);
      action('Girar', () => page.rotation = (page.rotation + 1) % 4);
      action('Remover', () => { URL.revokeObjectURL(page.url); pages.splice(i, 1); });
      list.append(row);
    });
  }
  get('files').onchange = event => {
    for (const file of event.target.files) pages.push({file, url:URL.createObjectURL(file), rotation:0});
    event.target.value = '';
    render();
  };
  get('reset').onclick = () => {
    if (!confirm('Limpar a seleção?')) return;
    for (const page of pages) URL.revokeObjectURL(page.url);
    pages.length = 0;
    render();
  };
  get('export').onclick = async () => {
    const section = document.querySelector('section');
    section.inert = true;
    const canvas = document.createElement('canvas');
    const images = [];
    try {
      for (const page of pages) {
        statusText('Preparando página ' + (images.length + 1) + ' de ' + pages.length);
        const photo = await loadPhoto(page.file);
        paint(photo, canvas, 2400, page.rotation);
        images.push({width:canvas.width, height:canvas.height, blob:await encode(canvas, 'image/jpeg')});
      }
      download(makePDF(images), 'fotos.pdf');
      statusText('PDF pronto.');
    } catch {
      statusText('Erro na página ' + (images.length + 1) + '. Tente uma foto menor em JPG ou PNG.');
    } finally {
      canvas.width = 0;
      section.inert = false;
    }
  };
}

function yieldCalculator() {
  const form = document.querySelector('form');
  const output = document.querySelector('output');
  const tabs = document.querySelectorAll('.switch button');
  let buying = false;
  function read(id, integer = false) {
    const text = get(id).value.trim();
    if (!text) return null;
    const valid = integer ? /^\d{1,7}$/ : /^\d{1,8}([.,]\d{1,3})?$/;
    const value = Number(text.replace(',', '.'));
    return valid.test(text) && value > 0 ? value : NaN;
  }
  function scale(id) {
    return get(id).selectedIndex % 2 ? 1000000 : 1000;
  }
  function show(n) {
    return n.toLocaleString('pt-BR', {maximumFractionDigits:6});
  }
  function mass(n) {
    const large = n >= 1000000;
    const volume = get('measure').selectedIndex >= 2;
    return show(n / (large ? 1000000 : 1000)) + (volume ? (large ? ' L' : ' mL') : (large ? ' kg' : ' g'));
  }
  function calculate() {
    statusText('');
    get('copy').hidden = true;
    const size = read('size');
    const amount = read('amount');
    const people = read('people', true);
    const each = read('each', true);
    const inputs = buying ? [people, each, size] : [amount, size];
    if (inputs.some(Number.isNaN)) {
      output.textContent = 'Use números positivos, até 3 casas decimais e quantidades inteiras para pessoas e unidades.';
      return;
    }
    if (inputs.includes(null)) {
      output.textContent = 'Preencha os campos para calcular.';
      return;
    }
    const portion = Math.round(size * scale('measure'));
    const total = buying ? portion * people * each : Math.round(amount * scale('unit'));
    if (!Number.isSafeInteger(total)) {
      output.textContent = 'Quantidade muito grande. Reduza os valores.';
      return;
    }
    const count = Math.floor(total / portion);
    const units = show(count) + (count === 1 ? ' unidade' : ' unidades');
    const extra = total % portion;
    output.textContent = buying ? 'Compre ' + mass(total) + ' para ' + units + '.' :
      units + ' de ' + mass(portion) + (extra ? '\nSobra de ' + mass(extra) : '\nSem sobra');
    get('copy').hidden = false;
  }
  function sync(source) {
    const target = source === 'unit' ? 'measure' : 'unit';
    const volume = get(source).selectedIndex >= 2;
    if (volume !== (get(target).selectedIndex >= 2)) get(target).selectedIndex = volume ? 2 : 0;
    get('portion').firstChild.textContent = volume ? 'Volume por unidade' : 'Peso por unidade';
    calculate();
  }
  tabs.forEach((tab, i) => tab.onclick = () => {
    buying = i === 1;
    tabs.forEach(item => item.setAttribute('aria-pressed', item === tab));
    get('party').hidden = !buying;
    get('quantity').hidden = buying;
    calculate();
  });
  form.onsubmit = event => event.preventDefault();
  form.oninput = event => event.target.tagName === 'SELECT' ? sync(event.target.id) : calculate();
  form.onreset = () => setTimeout(() => sync('unit'), 0);
  get('example').onclick = () => {
    get('amount').value = '800';
    get('people').value = '10';
    get('each').value = '4';
    get('size').value = '20';
    get('unit').selectedIndex = get('measure').selectedIndex = 0;
    sync('unit');
  };
  get('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(output.textContent); statusText('Resultado copiado.'); }
    catch { window.prompt('Copie o resultado', output.textContent); }
  };
}

const tools = {'cobrir-dados':cover, 'fotos-em-pdf':photos, 'quanto-rende':yieldCalculator};
tools[document.querySelector('main').id]?.();
