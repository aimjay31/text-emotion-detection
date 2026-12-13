const find = selector => document.querySelector(selector);
const input = find('#sentence');
const result = find('#result');
const analyze = find('#analyze');
const dialog = find('dialog');
find('#about').onclick = () => dialog.showModal();
find('#close').onclick = () => dialog.close();

let request;
function update() {
  request?.abort();
  find('#count').textContent = input.value.length + ' / 1000';
  result.replaceChildren();
}
input.oninput = update;
document.querySelectorAll('[data-sample]').forEach(button => {
  button.onclick = () => {
    input.value = button.dataset.sample;
    update();
    input.focus();
  };
});

find('form').onsubmit = async event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    result.textContent = 'Enter a sentence first.';
    input.focus();
    return;
  }
  request = new AbortController();
  analyze.disabled = true;
  result.textContent = 'Analyzing…';
  try {
    const response = await fetch('/predict', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({text}),
      signal: request.signal
    });
    const data = await response.json();
    if (!response.ok || !data.emotion) {
      result.textContent = data.error || 'Prediction unavailable. Please try again.';
      return;
    }
    const label = document.createElement('strong');
    label.textContent = data.emotion;
    result.replaceChildren('Predicted emotion', label);
  } catch (error) {
    if (error.name !== 'AbortError') result.textContent = 'Could not reach the model. Check the Flask server.';
  } finally {
    analyze.disabled = false;
  }
};

// Draw a twisted tube of light from overlapping contour lines.
const ctx = find('canvas').getContext('2d');
const {sin, cos, PI} = Math;
ctx.translate(600,600);
ctx.rotate(-0.38);
ctx.globalCompositeOperation = 'lighter';
const spectrum = ctx.createLinearGradient(-420,-300,420,390);
['#ff8c34','#fc4524','#bd2157','#641de9','#246aff'].forEach((color,i) => spectrum.addColorStop(i/4,color));
ctx.strokeStyle = spectrum;
for (let j=0; j<380; j++) {
  const v = 2*PI*j/380;
  ctx.beginPath();
  for (let i=0; i<=600; i++) {
    const u = 2*PI*i/600;
    const twist = v + 2*u + 0.65*sin(3*u);
    const width = 130 + 44*cos(3*u+0.4);
    const radius = 323 + width*cos(twist) + 46*sin(3*u);
    const z = width*sin(twist) + 128*sin(2*u+0.6);
    const scale = 1050/(1150-z);
    const x = radius*cos(u)*scale;
    const y = (radius*sin(u)*0.79 + z*0.58)*scale;
    ctx.lineTo(x,y);
  }
  ctx.globalAlpha = .1 + .21*(1+cos(7*v))/2;
  ctx.lineWidth = j%8 === 0 ? 2.2 : .85;
  ctx.stroke();
}
ctx.globalAlpha = .24;
ctx.filter = 'blur(22px)';
ctx.resetTransform();
ctx.drawImage(ctx.canvas,0,0);
