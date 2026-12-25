(() => {
  'use strict';
  const byId = (id) => document.getElementById(id);
  const inputs = {
    temperature: byId('temperature'),
    pressure: byId('pressure'),
    time: byId('duration'),
    gasFlow: byId('gas-flow')
  };
  const chart = byId('process-chart');
  if (!chart || !inputs.temperature || !inputs.pressure || !inputs.time || !inputs.gasFlow) return;
  const ctx = chart.getContext('2d');
  if (!ctx) return;

  const model = window.ProcessModel;
  if (!model) return;
  const initial = Object.freeze({ temperature: 673, pressure: 50, time: 60, gasFlow: 100 });
  const outputIds = { etch: byId('etch-output'), deposition: byId('deposition-output'), temperature: byId('temperature-output') };
  const current = () => ({
    temperature: Number(inputs.temperature.value),
    pressure: Number(inputs.pressure.value),
    time: Number(inputs.time.value),
    gasFlow: Number(inputs.gasFlow.value)
  });

  function format(value, digits) {
    if (!Number.isFinite(value)) return '—';
    return Math.abs(value) > 0 && Math.abs(value) < 0.00005 ? value.toExponential(2) : value.toFixed(digits);
  }
  function formatAxis(value) {
    return Math.abs(value) > 0 && Math.abs(value) < 0.001 ? value.toExponential(1) : value.toFixed(4);
  }

  function drawChart(parameters) {
    const rect = chart.getBoundingClientRect();
    const cssWidth = Math.max(280, rect.width);
    const cssHeight = Math.max(165, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    chart.width = Math.round(cssWidth * dpr);
    chart.height = Math.round(cssHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const left = 52, right = cssWidth - 12, top = 14, bottom = cssHeight - 28;
    const plotWidth = right - left, plotHeight = bottom - top;
    const samples = [];
    let maxValue = 0;
    for (let index = 0; index <= 100; index += 1) {
      const temp = 300 + index * 5;
      const value = model.etchRate(temp, parameters.pressure, parameters.gasFlow);
      samples.push({ temperature: temp, value: value });
      maxValue = Math.max(maxValue, value);
    }
    maxValue = maxValue * 1.12 || 1;
    ctx.clearRect(0, 0, cssWidth, cssHeight);
    ctx.font = '9px SFMono-Regular, Consolas, monospace';
    ctx.textBaseline = 'middle';
    for (let line = 0; line <= 4; line += 1) {
      const y = top + (plotHeight / 4) * line;
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(143, 226, 176, 0.13)';
      ctx.lineWidth = 1;
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
      ctx.fillStyle = '#78917f';
      ctx.textAlign = 'right';
      ctx.fillText(formatAxis(maxValue * (1 - line / 4)), left - 9, y);
    }
    for (let tick = 0; tick <= 5; tick += 1) {
      const x = left + (plotWidth / 5) * tick;
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(143, 226, 176, 0.08)';
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
      ctx.fillStyle = '#78917f';
      ctx.textAlign = 'center';
      ctx.fillText(String(300 + tick * 100), x, bottom + 15);
    }
    ctx.beginPath();
    samples.forEach((sample, index) => {
      const x = left + ((sample.temperature - 300) / 500) * plotWidth;
      const y = bottom - (sample.value / maxValue) * plotHeight;
      if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#9bf7c7';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(155, 247, 199, 0.48)';
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;

    const selected = model.etchRate(parameters.temperature, parameters.pressure, parameters.gasFlow);
    const selectedX = left + ((parameters.temperature - 300) / 500) * plotWidth;
    const selectedY = bottom - (selected / maxValue) * plotHeight;
    ctx.beginPath();
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = 'rgba(122, 220, 228, 0.68)';
    ctx.moveTo(selectedX, top);
    ctx.lineTo(selectedX, bottom);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(selectedX, selectedY, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#c2ffe0';
    ctx.fill();
    ctx.strokeStyle = '#2d865b';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function update() {
    const p = current();
    const rate = model.etchRate(p.temperature, p.pressure, p.gasFlow);
    const thickness = model.depositionThickness(p.temperature, p.pressure, p.time, p.gasFlow);
    byId('temperature-value').textContent = p.temperature + ' K';
    byId('pressure-value').textContent = p.pressure + ' Pa';
    byId('duration-value').textContent = p.time + ' s';
    byId('gas-flow-value').textContent = p.gasFlow + ' sccm';
    outputIds.etch.innerHTML = format(rate, 4) + ' <small>nm/s</small>';
    outputIds.deposition.innerHTML = format(thickness, 3) + ' <small>nm</small>';
    outputIds.temperature.innerHTML = p.temperature + ' <small>K</small>';
    chart.setAttribute('aria-label', 'Calculated etch rate increases with temperature. Current temperature ' + p.temperature + ' kelvin, pressure ' + p.pressure + ' pascals, and gas flow ' + p.gasFlow + ' standard cubic centimetres per minute.');
    drawChart(p);
  }

  Object.values(inputs).forEach((input) => input.addEventListener('input', update));
  byId('reset-lab').addEventListener('click', () => {
    inputs.temperature.value = initial.temperature;
    inputs.pressure.value = initial.pressure;
    inputs.time.value = initial.time;
    inputs.gasFlow.value = initial.gasFlow;
    update();
  });
  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(() => {
      resizeFrame = 0;
      drawChart(current());
    });
  }, { passive: true });
  update();
})();