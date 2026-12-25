(() => {
      'use strict';
      const $ = (id) => document.getElementById(id);
      const el = {
        temperature: $('temperature'), pressure: $('pressure'), duration: $('duration'), gasFlow: $('gas-flow'),
        temperatureValue: $('temperature-value'), pressureValue: $('pressure-value'), durationValue: $('duration-value'), gasFlowValue: $('gas-flow-value'),
        parameterSummary: $('parameter-summary'), modelOutput: $('model-output'),
        etchTab: $('etch-tab'), depositionTab: $('deposition-tab'), scaleToggle: $('scale-toggle'), compareToggle: $('compare-toggle'), resetZoom: $('reset-zoom'), exportCsv: $('export-csv'),
        chart: $('scientific-chart'), chartWrap: $('chart-wrap'), grid: $('grid-layer'), axis: $('axis-layer'), compare: $('compare-layer'), mainCurve: $('main-curve'),
        selectedLine: $('selected-line'), selectedPoint: $('selected-point'), hoverLine: $('hover-line'), hoverPoint: $('hover-point'), selection: $('selection-rect'), hit: $('plot-hit'), tooltip: $('chart-tooltip'),
        readoutAxis: $('readout-axis'), readoutValue: $('readout-value'), legend: $('legend'), sensitivityBody: $('sensitivity-body'),
      };

      // Constants and equations mirror simulation.py in the linked repository.
      const MODEL = Object.freeze({ k: 0.02, activationEnergyEv: 0.5, boltzmannEvPerK: 8.617e-5, depositionFactor: 0.3 });
      const PLOT = { left: 62, right: 606, top: 12, bottom: 184, width: 544, height: 172, fullMin: 300, fullMax: 800 };
      let VIEW_WIDTH = 620;
      function updateChartDimensions() {
        const compact = window.matchMedia('(max-width: 760px)').matches;
        VIEW_WIDTH = compact ? 360 : 620;
        PLOT.left = compact ? 47 : 62;
        PLOT.right = compact ? 350 : 606;
        PLOT.width = PLOT.right - PLOT.left;
        PLOT.top = 12; PLOT.bottom = 184; PLOT.height = PLOT.bottom - PLOT.top;
        el.chart.setAttribute('viewBox', `0 0 ${VIEW_WIDTH} 220`);
        el.hit.setAttribute('x', PLOT.left);
        el.hit.setAttribute('y', PLOT.top);
        el.hit.setAttribute('width', PLOT.width);
        el.hit.setAttribute('height', PLOT.height);
      }
      const state = { metric: 'etch', logarithmic: false, compare: false, xMin: PLOT.fullMin, xMax: PLOT.fullMax, hoverTemperature: null, dragging: false, dragStart: 0, dragCurrent: 0 };
      const pressureComparisons = [25, 50, 100, 150];

      const params = () => ({
        temperature: Number(el.temperature.value), pressure: Number(el.pressure.value),
        time: Number(el.duration.value), gasFlow: Number(el.gasFlow.value),
      });
      const etchRate = (temperature, pressure, gasFlow) =>
        MODEL.k * gasFlow * Math.exp(-MODEL.activationEnergyEv / (MODEL.boltzmannEvPerK * temperature)) * Math.sqrt(pressure / 100);
      const depositionThickness = (temperature, pressure, time, gasFlow) =>
        etchRate(temperature, pressure, gasFlow) * MODEL.depositionFactor * time;
      const modelValue = (temperature, p = params()) => state.metric === 'etch'
        ? etchRate(temperature, p.pressure, p.gasFlow)
        : depositionThickness(temperature, p.pressure, p.time, p.gasFlow);
      const fmt = (value, digits = 3) => {
        if (!Number.isFinite(value)) return '—';
        if (value === 0) return '0';
        if (Math.abs(value) >= 0.01 && Math.abs(value) < 1000) return value.toFixed(digits);
        return value.toExponential(2).replace('e-', 'e−').replace('e+', 'e+');
      };
      const xMap = (temperature) => PLOT.left + ((temperature - state.xMin) / (state.xMax - state.xMin)) * PLOT.width;
      const xUnmap = (x) => state.xMin + ((x - PLOT.left) / PLOT.width) * (state.xMax - state.xMin);
      const yMap = (value, yMin, yMax) => {
        if (state.logarithmic) {
          const lo = Math.log10(yMin), hi = Math.log10(yMax);
          return PLOT.bottom - ((Math.log10(Math.max(value, yMin)) - lo) / (hi - lo)) * PLOT.height;
        }
        return PLOT.bottom - ((value - yMin) / (yMax - yMin)) * PLOT.height;
      };
      const makeSamples = (p, count = 121) => {
        const result = [];
        for (let i = 0; i < count; i++) {
          const t = state.xMin + (i / (count - 1)) * (state.xMax - state.xMin);
          result.push({ temperature: t, value: modelValue(t, p) });
        }
        return result;
      };
      const niceStep = (range, target = 5) => {
        const raw = range / target;
        const power = Math.pow(10, Math.floor(Math.log10(raw)));
        const fraction = raw / power;
        const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
        return nice * power;
      };
      const linearTicks = (min, max, count = 5) => {
        const step = niceStep(max - min, count);
        const first = Math.ceil(min / step) * step;
        const ticks = [];
        for (let value = first, i = 0; value <= max + step * 0.001 && i < 10; value += step, i++) ticks.push(value);
        return ticks.length ? ticks : [min, max];
      };
      const logTicks = (min, max) => {
        const start = Math.floor(Math.log10(min));
        const end = Math.ceil(Math.log10(max));
        const ticks = [];
        for (let exponent = start; exponent <= end; exponent++) {
          const value = Math.pow(10, exponent);
          if (value >= min * 0.999 && value <= max * 1.001) ticks.push(value);
        }
        return ticks.length >= 2 ? ticks : [min, max];
      };
      const pathFor = (samples, yMin, yMax) => samples.map((point, index) =>
        `${index ? 'L' : 'M'}${xMap(point.temperature).toFixed(2)},${yMap(point.value, yMin, yMax).toFixed(2)}`
      ).join(' ');

      function renderAxes(yMin, yMax) {
        const xTicks = linearTicks(state.xMin, state.xMax, 5);
        const yTicks = state.logarithmic ? logTicks(yMin, yMax) : linearTicks(yMin, yMax, 5);
        const grid = [];
        const axis = [];
        xTicks.forEach(value => {
          const x = xMap(value);
          grid.push(`<line class="chart-grid" x1="${x}" y1="${PLOT.top}" x2="${x}" y2="${PLOT.bottom}"/>`);
          axis.push(`<text class="chart-tick" x="${x}" y="${PLOT.bottom + 18}" text-anchor="middle">${Math.round(value)}</text>`);
        });
        yTicks.forEach(value => {
          const y = yMap(value, yMin, yMax);
          grid.push(`<line class="chart-grid" x1="${PLOT.left}" y1="${y}" x2="${PLOT.right}" y2="${y}"/>`);
          axis.push(`<text class="chart-tick" x="${PLOT.left - 10}" y="${y + 3}" text-anchor="end">${fmt(value, 2)}</text>`);
        });
        axis.push(`<line class="chart-axis" x1="${PLOT.left}" y1="${PLOT.bottom}" x2="${PLOT.right}" y2="${PLOT.bottom}"/>`);
        axis.push(`<text class="chart-axis-title" x="${(PLOT.left + PLOT.right) / 2}" y="218" text-anchor="middle">TEMPERATURE · K</text>`);
        axis.push(`<text class="chart-axis-title chart-axis-y" x="10" y="${PLOT.top + 3}" transform="rotate(-90 10 ${PLOT.top + 3})" text-anchor="end">${state.metric === 'etch' ? 'ETCH RATE · nm/s' : 'DEPOSITED · nm'}</text>`);
        el.grid.innerHTML = grid.join('');
        el.axis.innerHTML = axis.join('');
      }

      function renderSensitivity(p, baseValue) {
        if (!el.sensitivityBody) return;
        const settings = [
          { label: 'Temperature', key: 'temperature', min: 300, max: 800 },
          { label: 'Pressure', key: 'pressure', min: 10, max: 200 },
          { label: 'Process time', key: 'time', min: 10, max: 300 },
          { label: 'Gas flow', key: 'gasFlow', min: 10, max: 300 },
        ];
        const rows = settings.map(({ label, key, min, max }) => {
          const current = p[key];
          let candidate = Math.min(max, current * 1.01);
          if (candidate === current) candidate = Math.max(min, current * .99);
          const relativeChange = (candidate - current) / current;
          let candidateParams = { ...p };
          let candidateTemperature = p.temperature;
          if (key === 'temperature') candidateTemperature = candidate;
          else candidateParams[key] = candidate;
          const nextValue = modelValue(candidateTemperature, candidateParams);
          const elasticity = relativeChange && baseValue ? ((nextValue / baseValue - 1) / relativeChange) : 0;
          const response = `${elasticity >= 0 ? '+' : ''}${elasticity.toFixed(2)}%`;
          return `<tr><td>${label}</td><td>${response}</td></tr>`;
        });
        el.sensitivityBody.innerHTML = rows.join('');
      }

      function render() {
        const p = params();
        const samples = makeSamples(p);
        const allValues = samples.map(s => s.value);
        if (state.compare) {
          pressureComparisons.forEach(pressure => {
            const comparison = makeSamples({ ...p, pressure });
            comparison.forEach(point => allValues.push(point.value));
          });
        }
        let yMin, yMax;
        const observedMin = Math.min(...allValues);
        const observedMax = Math.max(...allValues);
        if (state.logarithmic) {
          yMin = Math.pow(10, Math.floor(Math.log10(Math.max(observedMin, Number.MIN_VALUE))));
          yMax = Math.pow(10, Math.ceil(Math.log10(observedMax * 1.08)));
          if (yMin === yMax) yMax *= 10;
        } else {
          yMin = 0;
          yMax = observedMax * 1.08 || 1;
        }

        renderAxes(yMin, yMax);
        el.mainCurve.setAttribute('d', pathFor(samples, yMin, yMax));
        const comparisonPaths = [];
        if (state.compare) {
          pressureComparisons.filter(pressure => pressure !== p.pressure).forEach((pressure, index) => {
            const curveSamples = makeSamples({ ...p, pressure });
            const dashPatterns = ['2 4', '4 3', '7 4', '1 3'];
            comparisonPaths.push(`<path class="compare-curve" stroke-dasharray="${dashPatterns[index % dashPatterns.length]}" style="opacity:${.42 + index * .1}" d="${pathFor(curveSamples, yMin, yMax)}"/>`);
          });
        }
        el.compare.innerHTML = comparisonPaths.join('');
        const selected = modelValue(p.temperature, p);
        const sx = xMap(p.temperature), sy = yMap(selected, yMin, yMax);
        const selectedVisible = p.temperature >= state.xMin && p.temperature <= state.xMax;
        el.selectedLine.setAttribute('visibility', selectedVisible ? 'visible' : 'hidden');
        el.selectedPoint.setAttribute('visibility', selectedVisible ? 'visible' : 'hidden');
        el.selectedLine.setAttribute('x1', sx); el.selectedLine.setAttribute('x2', sx);
        el.selectedLine.setAttribute('y1', PLOT.top); el.selectedLine.setAttribute('y2', PLOT.bottom);
        el.selectedLine.setAttribute('visibility', 'visible');
        el.selectedPoint.setAttribute('cx', sx); el.selectedPoint.setAttribute('cy', sy);
        el.selectedPoint.setAttribute('visibility', 'visible');
        el.temperatureValue.textContent = `${p.temperature} K`;
        el.pressureValue.textContent = `${p.pressure} Pa`;
        el.durationValue.textContent = `${p.time} s`;
        el.gasFlowValue.textContent = `${p.gasFlow} sccm`;
        el.parameterSummary.textContent = `${p.temperature} K · ${p.pressure} Pa · ${p.time} s · ${p.gasFlow} sccm`;
        const unit = state.metric === 'etch' ? 'nm/s' : 'nm';
        el.modelOutput.textContent = `${fmt(selected, 4)} ${unit}`;
        el.readoutAxis.textContent = state.logarithmic ? 'TEMPERATURE · K  /  LOG SCALE' : 'TEMPERATURE · K';
        el.readoutValue.innerHTML = `SELECTED <strong>${p.temperature} K · ${fmt(selected, 4)} ${unit}</strong>`;
        renderSensitivity(p, selected);
        el.legend.classList.toggle('visible', state.compare);
        if (state.compare) {
          const comparisonLegend = pressureComparisons.filter(pressure => pressure !== p.pressure).map((pressure, index) => {
            const opacity = .42 + index * .1;
            return `<span class="legend-item"><i class="legend-swatch dash" style="border-top-style:dashed;border-top-width:1px;opacity:${opacity}"></i>${pressure} Pa</span>`;
          }).join('');
          el.legend.innerHTML = `<span class="legend-item"><i class="legend-swatch main"></i>${p.pressure} Pa · current</span>${comparisonLegend}`;
        }
        el.scaleToggle.setAttribute('aria-pressed', String(state.logarithmic));
        el.scaleToggle.textContent = state.logarithmic ? 'LINEAR' : 'LOG';
        el.compareToggle.setAttribute('aria-pressed', String(state.compare));
        el.etchTab.setAttribute('aria-pressed', String(state.metric === 'etch'));
        el.depositionTab.setAttribute('aria-pressed', String(state.metric === 'deposition'));
        el.resetZoom.disabled = state.xMin === PLOT.fullMin && state.xMax === PLOT.fullMax;
        el.hoverLine.setAttribute('visibility', 'hidden');
        el.hoverPoint.setAttribute('visibility', 'hidden');
        el.tooltip.style.display = 'none';
      }

      function setMetric(metric) { state.metric = metric; render(); }
      function svgPoint(event) {
        const rect = el.chart.getBoundingClientRect();
        const vb = el.chart.viewBox.baseVal;
        return { x: ((event.clientX - rect.left) / rect.width) * vb.width, y: ((event.clientY - rect.top) / rect.height) * vb.height };
      }
      function closestSample(temp) {
        const p = params();
        const bounded = Math.min(state.xMax, Math.max(state.xMin, temp));
        return { temperature: bounded, value: modelValue(bounded, p) };
      }
      function showTooltip(event, point) {
        const p = params();
        const chartRect = el.chartWrap.getBoundingClientRect();
        const svgRect = el.chart.getBoundingClientRect();
        const x = ((xMap(point.temperature)) / 620) * svgRect.width + (svgRect.left - chartRect.left);
        const yVal = point.value;
        const unit = state.metric === 'etch' ? 'nm/s' : 'nm';
        const tooltipLeft = Math.max(4, Math.min(chartRect.width - 144, x + 13));
        const tooltipTop = Math.max(2, Math.min(chartRect.height - 58, ((svgPoint(event).y / 220) * svgRect.height) - 8));
        el.tooltip.innerHTML = `<strong>${point.temperature.toFixed(1)} K</strong>${state.metric === 'etch' ? 'Etch rate' : 'Deposited'}: ${fmt(yVal, 4)} ${unit}<br>Pressure: ${p.pressure} Pa`;
        el.tooltip.style.left = `${tooltipLeft}px`;
        el.tooltip.style.top = `${tooltipTop}px`;
        el.tooltip.style.display = 'block';
        const px = xMap(point.temperature), py = currentY(point.value);
        el.hoverLine.setAttribute('x1', px); el.hoverLine.setAttribute('x2', px);
        el.hoverLine.setAttribute('y1', PLOT.top); el.hoverLine.setAttribute('y2', PLOT.bottom);
        el.hoverPoint.setAttribute('cx', px); el.hoverPoint.setAttribute('cy', py);
        el.hoverLine.setAttribute('visibility', 'visible'); el.hoverPoint.setAttribute('visibility', 'visible');
      }
      function currentY(value) {
        const p = params();
        const samples = makeSamples(p);
        let values = samples.map(s => s.value);
        if (state.compare) pressureComparisons.forEach(pressure => makeSamples({ ...p, pressure }).forEach(s => values.push(s.value)));
        const max = Math.max(...values) * 1.08 || 1;
        if (state.logarithmic) {
          const min = Math.pow(10, Math.floor(Math.log10(Math.max(Math.min(...values), Number.MIN_VALUE))));
          const hi = Math.pow(10, Math.ceil(Math.log10(max)));
          return yMap(value, min, hi);
        }
        return yMap(value, 0, max);
      }

      el.hit.addEventListener('pointermove', event => {
        const pt = svgPoint(event);
        if (state.dragging) {
          state.dragCurrent = Math.min(PLOT.right, Math.max(PLOT.left, pt.x));
          const x = Math.min(state.dragStart, state.dragCurrent);
          const width = Math.abs(state.dragCurrent - state.dragStart);
          el.selection.setAttribute('x', x); el.selection.setAttribute('width', width);
          el.selection.setAttribute('visibility', 'visible');
          return;
        }
        if (pt.x < PLOT.left || pt.x > PLOT.right || pt.y < PLOT.top || pt.y > PLOT.bottom) return;
        const point = closestSample(xUnmap(pt.x));
        showTooltip(event, point);
      });
      el.hit.addEventListener('pointerleave', () => {
        if (!state.dragging) {
          el.hoverLine.setAttribute('visibility', 'hidden');
          el.hoverPoint.setAttribute('visibility', 'hidden');
          el.tooltip.style.display = 'none';
        }
      });
      el.hit.addEventListener('pointerdown', event => {
        const pt = svgPoint(event);
        if (pt.x < PLOT.left || pt.x > PLOT.right || pt.y < PLOT.top || pt.y > PLOT.bottom) return;
        state.dragging = true; state.dragStart = pt.x; state.dragCurrent = pt.x;
        el.hit.setPointerCapture?.(event.pointerId);
      });
      el.hit.addEventListener('pointerup', event => {
        if (!state.dragging) return;
        const pt = svgPoint(event);
        state.dragCurrent = Math.min(PLOT.right, Math.max(PLOT.left, pt.x));
        const dx = Math.abs(state.dragCurrent - state.dragStart);
        state.dragging = false;
        el.selection.setAttribute('visibility', 'hidden');
        if (dx <= 22 && event.pointerType !== 'mouse' && pt.x >= PLOT.left && pt.x <= PLOT.right) {
          showTooltip(event, closestSample(xUnmap(pt.x)));
        }
        if (dx > 22) {
          const a = xUnmap(Math.min(state.dragStart, state.dragCurrent));
          const b = xUnmap(Math.max(state.dragStart, state.dragCurrent));
          state.xMin = Math.max(PLOT.fullMin, Math.min(a, b));
          state.xMax = Math.min(PLOT.fullMax, Math.max(a, b));
          if (state.xMax - state.xMin >= 10) render();
          else { state.xMin = PLOT.fullMin; state.xMax = PLOT.fullMax; render(); }
        }
      });
      el.hit.addEventListener('pointercancel', () => {
        state.dragging = false; el.selection.setAttribute('visibility', 'hidden');
      });

      [el.temperature, el.pressure, el.duration, el.gasFlow].forEach(input => input.addEventListener('input', render));
      el.etchTab.addEventListener('click', () => setMetric('etch'));
      el.depositionTab.addEventListener('click', () => setMetric('deposition'));
      el.scaleToggle.addEventListener('click', () => { state.logarithmic = !state.logarithmic; render(); });
      el.compareToggle.addEventListener('click', () => { state.compare = !state.compare; render(); });
      el.resetZoom.addEventListener('click', () => { state.xMin = PLOT.fullMin; state.xMax = PLOT.fullMax; render(); });
      el.exportCsv.addEventListener('click', () => {
        const p = params();
        const rows = [['model_version', 'temperature_K', 'pressure_Pa', 'process_time_s', 'gas_flow_sccm', 'rate_coefficient', 'activation_energy_eV', 'boltzmann_eV_per_K', 'deposition_factor', 'etch_rate_nm_s', 'deposited_thickness_nm']];
        for (let temperature = state.xMin; temperature <= state.xMax + .001; temperature += 2) {
          const rate = etchRate(temperature, p.pressure, p.gasFlow);
          const thickness = rate * MODEL.depositionFactor * p.time;
          rows.push(['website-preview-1.0', temperature.toFixed(1), p.pressure, p.time, p.gasFlow, MODEL.k, MODEL.activationEnergyEv, MODEL.boltzmannEvPerK, MODEL.depositionFactor, rate.toPrecision(12), thickness.toPrecision(12)]);
        }
        const csv = rows.map(row => row.join(',')).join('\r\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'process-simulator-data.csv';
        document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
      });

      updateChartDimensions();
      window.addEventListener('resize', () => { updateChartDimensions(); render(); }, { passive: true });
      render();
    })();;

/* Eve and scientific graph client */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const launcher = $('si-launcher');
  const panel = $('si-panel');
  const backdrop = $('si-backdrop');
  const closeButton = $('si-close');
  const newChatButton = $('si-new-chat');
  const form = $('si-form');
  const input = $('si-input');
  const send = $('si-send');
  const sendArrow = $('si-send-arrow');
  const sendStop = $('si-send-stop');
  const messagesEl = $('si-messages');
  const status = $('si-status');
  const statusText = $('si-status-text');
  const HISTORY_KEY = 'eve-guest-conversation-v3';
  const WELCOME_HTML = $('si-welcome')?.outerHTML || '';
  const MAX_TURNS = 16;
  const recentQuickReplies = new Map();
  let isOpen = false;
  let isBusy = false;
  let assistantAvailability = 'Available';
  let abortController = null;
  let conversation = loadHistory();

  function loadHistory() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(HISTORY_KEY) || '[]');
      if (!Array.isArray(saved)) return [];
      return saved.filter((item) => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string' && item.content.length <= 12000).slice(-MAX_TURNS);
    } catch { return []; }
  }

  function saveHistory() {
    try { sessionStorage.setItem(HISTORY_KEY, JSON.stringify(conversation.slice(-MAX_TURNS))); }
    catch { /* Private browsing or storage restrictions should not break the chat. */ }
  }

  function appendHistory(role, content) {
    conversation.push({ role, content });
    if (conversation.length > MAX_TURNS) conversation = conversation.slice(-MAX_TURNS);
    saveHistory();
  }

  function chooseReply(key, variants) {
    if (!variants.length) return '';
    let index = Math.floor(Math.random() * variants.length);
    if (variants.length > 1 && index === recentQuickReplies.get(key)) index = (index + 1 + Math.floor(Math.random() * (variants.length - 1))) % variants.length;
    recentQuickReplies.set(key, index);
    return variants[index];
  }

  function getQuickReply(raw) {
    const text = String(raw || '').trim();
    const value = text.toLowerCase().replace(/[’']/g, "'").replace(/[!?.,…]+$/g, '').replace(/\s+/g, ' ');
    const isRussian = /[а-яё]/i.test(text);
    const pool = (en, ru) => isRussian ? ru : en;

    if (/^(?:\/?help|\/?commands|what can you do|what can i ask|show topics|topics)$/i.test(value)) {
      return isRussian
        ? 'Могу рассказать об Адаме и его проектах, объяснить его взгляды на SI и сингулярность, обсудить космос, инженерию, бизнес и инфраструктуру будущего, найти актуальные источники или помочь с расчётами. Попробуйте: «Адам и его идеи», «сингулярность», «будущая ценность», «Process Simulator» или «рассчитай 24 × 18». Можно просто задать вопрос своими словами.'
        : 'I can introduce Adam and his work, explain his perspective on SI and the Singularity, explore space, engineering, business and future infrastructure, research current questions, or help with calculations. Try “about Adam”, “the Singularity”, “future value”, “Process Simulator”, or “calculate 24 × 18” — or simply ask in your own words.';
    }
    if (/^(?:\/?links|adam'?s links|show (?:me )?(?:adam'?s )?links|social links)$/i.test(value)) {
      return isRussian
        ? 'Публичные ссылки Адама:\n\n- [X — AdamXMars](https://x.com/AdamXMars)\n- [GitHub — Adam-Xsi](https://github.com/Adam-Xsi)\n- [Process Simulator](https://github.com/Adam-Xsi/process-simulator)'
        : 'Here are Adam’s public links:\n\n- [X — AdamXMars](https://x.com/AdamXMars)\n- [GitHub — Adam-Xsi](https://github.com/Adam-Xsi)\n- [Process Simulator](https://github.com/Adam-Xsi/process-simulator)';
    }
    if (/^(?:who are you|what are you|what is your role|who is eve|\/?about eve)$/i.test(value)) {
      return isRussian
        ? 'Я Eve — персональный помощник Адама. Я помогаю гостям познакомиться с его работами и идеями, а также могу исследовать другие темы, проверять факты и выполнять расчёты.'
        : 'I’m Eve, Adam’s personal assistant. I help visitors discover his work and ideas, and I can also explore other subjects, check current information, and work through calculations.';
    }
    if (/^(?:how are you|how are you doing|how's it going|hows it going|how do you do)$/i.test(value)) {
      return chooseReply('how', pool(
        ['I’m doing well, thank you — ready to explore something interesting with you.', 'All is well here :) What would you like to look into?', 'Quietly curious and ready to help. How can I make your visit useful?', 'I’m here and attentive. What’s on your mind?', 'Doing nicely, thank you. What shall we explore?', 'Well, thank you for asking. I’m ready when you are.'],
        ['Всё хорошо, спасибо :) Готова помочь с вашим вопросом.', 'Спасибо, у меня всё спокойно и отлично. Что будем исследовать?', 'Я в порядке и внимательно слушаю. Что вас интересует?', 'Хорошо, благодарю. С чего начнём?', 'Всё замечательно. О чём хотели бы поговорить?', 'Спасибо, что спросили :) Чем могу быть полезна?']
      ));
    }
    if (/^(?:hi|hey|hello|hello eve|hi eve|hey eve|good morning|good afternoon|good evening|greetings|hiya|howdy|привет|привет eve|здравствуйте|доброе утро|добрый день|добрый вечер|доброго вечера|салам|салом)$/i.test(value)) {
      return chooseReply('greeting', pool(
        ['Hello! Good to have you here. What would you like to explore?', 'Hi there — welcome. I’m Eve, Adam’s assistant. How can I help?', 'Hey! Glad you stopped by. What’s on your mind?', 'Hello :) What can I help you discover today?', 'Hi. Feel free to ask about Adam, his work, or anything you’re curious about.', 'Good morning! What would you like to look into?', 'Good afternoon — welcome. Where shall we begin?', 'Good evening. What can I help you explore?', 'Hey there. I’m listening.', 'Welcome. Ask away — we can take one idea at a time.', 'Hello! Are you looking into Adam’s work, science, or something else?', 'Hi! What are you curious about today?', 'Nice to meet you. What brings you here?', 'I’m here. What would you like to know?', 'Hello there — how may I help?'],
        ['Здравствуйте! Рада помочь. Что вас интересует?', 'Привет :) С чего начнём?', 'Добро пожаловать. Что хотите узнать?', 'Здравствуйте. Могу рассказать об Адаме, его проектах и идеях — или обсудить другую тему.', 'Привет! Что сегодня интересно?', 'Добрый день! Чем могу быть полезна?', 'Рада знакомству. О чём поговорим?', 'Я здесь. Спрашивайте — разберём спокойно и по существу.', 'Здравствуйте! Что бы вы хотели исследовать?', 'Приветствую. Какой вопрос у вас на уме?', 'Добро пожаловать — начнём с того, что вам интересно.', 'Привет! Я Eve, помощник Адама. Чем могу помочь?']
      ));
    }
    if (/^(?:thanks|thank you|thank you eve|thanks eve|thx|ty|many thanks|much appreciated|i appreciate it|appreciate it|cheers|спасибо|спасибо большое|благодарю|большое спасибо|очень благодарен|очень благодарна)$/i.test(value)) {
      return chooseReply('thanks', pool(
        ['You’re very welcome :) I’m glad I could help.', 'Anytime. Happy to help.', 'You’re most welcome.', 'Of course — glad it was useful.', 'My pleasure. Feel free to ask whenever something comes to mind.', 'You’re welcome. Curiosity is always welcome here.', 'Happy to help — truly.', 'You’re very welcome. We can explore another question whenever you like.', 'Glad that helped.', 'Thank you for saying so. I’m here whenever you need me.', 'You’re welcome :) Hope that made things clearer.', 'Of course. That’s what I’m here for.'],
        ['Пожалуйста :) Рада, что пригодилось.', 'Всегда пожалуйста. Обращайтесь, когда появится новый вопрос.', 'Мне приятно помочь.', 'Рада, что стало понятнее.', 'Не за что — исследовать интересные вопросы всегда приятно.', 'Пожалуйста. Если появится ещё вопрос, я рядом.', 'С удовольствием.', 'Была рада помочь :)', 'Спасибо вам за добрые слова.', 'Конечно. Хорошего вам дня!', 'Рада быть полезной.', 'Всегда к вашим услугам.']
      ));
    }
    if (/^(?:bye|goodbye|see you|see you later|take care|talk soon|that's all|that is all|пока|до свидания|до скорого|всего доброго|хорошего дня)$/i.test(value)) {
      return chooseReply('farewell', pool(
        ['Goodbye — it was nice talking with you. Take care.', 'See you next time. Stay curious.', 'Take care, and thank you for stopping by.', 'Until next time. I’ll be here whenever you need a hand.', 'Have a good one :)'],
        ['До встречи! Спасибо, что заглянули.', 'Всего доброго. Сохраняйте любознательность.', 'Берегите себя и хорошего дня.', 'До скорого — буду рада помочь снова.', 'Хорошего дня :)']
      ));
    }
    if (/^(?:you're great|you are great|you're smart|you are smart|nice assistant|good bot|love this|you helped a lot|классно|молодец|умница|ты молодец|ты умная|отличный помощник)$/i.test(value)) {
      return chooseReply('kindness', pool(
        ['That’s kind of you — thank you. I’m glad I could help.', 'I appreciate that. I’ll do my best to stay useful and accurate.', 'Thank you :) Good questions make a conversation better.', 'That’s lovely to hear. Let’s keep the curiosity going.'],
        ['Спасибо, очень приятно :) Постараюсь и дальше быть полезной и точной.', 'Благодарю. Хорошие вопросы делают беседу интереснее.', 'Очень добрые слова. Рада, что помогла.', 'Спасибо! Продолжим исследовать интересные идеи.']
      ));
    }
    return null;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function inlineMarkdown(text) {
    let safe = escapeHtml(text);
    safe = safe.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/(^|\s)\*([^*]+)\*(?=\s|$)/g, '$1<em>$2</em>');
    return safe;
  }

  function renderText(text) {
    const lines = String(text).replace(/\r/g, '').split('\n');
    const html = [];
    let listType = null;
    let codeLines = null;

    const closeList = () => {
      if (listType) html.push(listType === 'ol' ? '</ol>' : '</ul>');
      listType = null;
    };
    const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
    const isTableRule = (line) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);

    for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
      const line = lines[lineIndex];
      if (/^\s*```/.test(line)) {
        if (codeLines) {
          html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
          codeLines = null;
        } else {
          closeList();
          codeLines = [];
        }
        continue;
      }
      if (codeLines) { codeLines.push(line); continue; }
      if (!line.trim()) { closeList(); continue; }

      if (line.includes('|') && lineIndex + 1 < lines.length && isTableRule(lines[lineIndex + 1])) {
        closeList();
        const headers = cells(line);
        const rows = [];
        lineIndex += 2;
        while (lineIndex < lines.length && lines[lineIndex].includes('|') && lines[lineIndex].trim()) {
          rows.push(cells(lines[lineIndex]));
          lineIndex += 1;
        }
        lineIndex -= 1;
        const head = headers.map((cell) => `<th>${inlineMarkdown(cell)}</th>`).join('');
        const body = rows.map((row) => `<tr>${headers.map((_, index) => `<td>${inlineMarkdown(row[index] || '')}</td>`).join('')}</tr>`).join('');
        html.push(`<div class="si-table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`);
        continue;
      }

      const bullet = line.match(/^\s*[-*]\s+(.+)$/);
      const numbered = line.match(/^\s*\d+[.)]\s+(.+)$/);
      if (bullet || numbered) {
        const wanted = bullet ? 'ul' : 'ol';
        if (listType !== wanted) { closeList(); listType = wanted; html.push(wanted === 'ol' ? '<ol>' : '<ul>'); }
        html.push(`<li>${inlineMarkdown((bullet || numbered)[1])}</li>`);
        continue;
      }
      closeList();

      const heading = line.match(/^#{1,3}\s+(.+)$/);
      if (heading) html.push(`<h3>${inlineMarkdown(heading[1])}</h3>`);
      else html.push(`<p>${inlineMarkdown(line)}</p>`);
    }

    if (codeLines) html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
    closeList();
    return html.join('');
  }

  function addMessage(role, text, options = {}) {
    const welcome = $('si-welcome');
    if (welcome?.isConnected) welcome.remove();

    const item = document.createElement('article');
    item.className = `si-message ${role}`;
    const label = document.createElement('div');
    label.className = 'si-message-label';
    label.textContent = role === 'user' ? 'You' : 'Eve';
    const body = document.createElement('div');
    body.className = 'si-message-body';
    body.innerHTML = renderText(text);
    item.append(label, body);

    if (Array.isArray(options.sources) && options.sources.length) {
      const sources = document.createElement('div');
      sources.className = 'si-source-list';
      sources.append(document.createTextNode('SOURCES  '));
      options.sources.slice(0, 5).forEach((source, index) => {
        try {
          const url = new URL(source.url);
          if (!['http:', 'https:'].includes(url.protocol)) return;
          const link = document.createElement('a');
          link.href = url.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          const provider = source.source ? `${source.source} · ` : '';
          const year = source.published ? ` · ${source.published}` : '';
          link.textContent = `${provider}${source.title || `Source ${index + 1}`}${year}`;
          sources.append(link);
          if (index < Math.min(options.sources.length, 5) - 1) sources.append(document.createTextNode('  ·  '));
        } catch { /* Ignore malformed citation URLs. */ }
      });
      if (sources.childElementCount) body.append(sources);
    }

    if (role === 'assistant') {
      const tools = document.createElement('div');
      tools.className = 'si-message-tools';
      const copy = document.createElement('button');
      copy.className = 'si-copy';
      copy.type = 'button';
      copy.setAttribute('aria-label', 'Copy Eve response');
      copy.innerHTML = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5" y="5" width="8" height="9" rx="1.2" stroke="currentColor" stroke-width="1.1"/><path d="M10.5 5V3.5A1.5 1.5 0 0 0 9 2H4A1.5 1.5 0 0 0 2.5 3.5V10A1.5 1.5 0 0 0 4 11.5H5" stroke="currentColor" stroke-width="1.1"/></svg><span>Copy</span>';
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(String(text));
          copy.querySelector('span').textContent = 'Copied';
          window.setTimeout(() => { if (copy.isConnected) copy.querySelector('span').textContent = 'Copy'; }, 1100);
        } catch {
          copy.querySelector('span').textContent = 'Unavailable';
          window.setTimeout(() => { if (copy.isConnected) copy.querySelector('span').textContent = 'Copy'; }, 1300);
        }
      });
      tools.append(copy);
      item.append(tools);
    }
    if (options.isError && options.retryText) {
      const retry = document.createElement('button');
      retry.className = 'si-retry';
      retry.type = 'button';
      retry.textContent = 'Try again';
      retry.addEventListener('click', () => { item.remove(); submitMessage(options.retryText, { retry: true }); });
      item.append(retry);
    }

    messagesEl.append(item);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return item;
  }

  function addTyping() {
    const row = document.createElement('div');
    row.className = 'si-typing';
    row.id = 'si-typing';
    row.innerHTML = '<span class="si-typing-dots"><i></i><i></i><i></i></span><span>Eve is thinking…</span>';
    messagesEl.append(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    status.classList.add('is-thinking');
    panel.classList.add('is-thinking');
    statusText.textContent = 'One moment';
    return row;
  }

  function removeTyping(row) {
    row?.remove();
    status.classList.remove('is-thinking');
    panel.classList.remove('is-thinking');
    statusText.textContent = assistantAvailability;
  }

  function setBusy(value) {
    isBusy = value;
    input.disabled = value;
    newChatButton.disabled = value;
    send.classList.toggle('is-stop', value);
    send.setAttribute('aria-label', value ? 'Stop response' : 'Send message');
    send.title = value ? 'Stop response' : 'Send message';
    sendArrow.hidden = value;
    sendStop.hidden = !value;
    send.setAttribute('aria-busy', String(value));
    if (!value) {
      abortController = null;
      panel.classList.remove('is-thinking', 'is-speaking');
    }
  }

  function clearConversation() {
    if (isBusy) return;
    conversation = [];
    try { sessionStorage.removeItem(HISTORY_KEY); } catch { /* Ignore unavailable storage. */ }
    messagesEl.innerHTML = WELCOME_HTML;
    messagesEl.scrollTop = 0;
    bindSuggestions();
  }

  function bindSuggestions() {
    messagesEl.querySelectorAll('.si-suggestion').forEach((button) => {
      if (button.dataset.bound === 'true') return;
      button.dataset.bound = 'true';
      button.addEventListener('click', () => submitMessage(button.dataset.prompt || ''));
    });
  }

  async function refreshAssistantStatus() {
    if (window.location.protocol === 'file:') {
      assistantAvailability = 'Preview mode';
      statusText.textContent = assistantAvailability;
      status.title = 'Live conversation is available on the deployed website.';
      return;
    }
    assistantAvailability = 'Checking';
    statusText.textContent = assistantAvailability;
    try {
      const response = await fetch('/api/chat', { method: 'GET', cache: 'no-store', headers: { 'Accept': 'application/json' } });
      const info = await response.json().catch(() => ({}));
      if (response.ok && info.ready === true) {
        assistantAvailability = 'Available';
        statusText.textContent = assistantAvailability;
        status.title = 'The assistant connection is configured; live availability still depends on provider capacity.';
      } else {
        assistantAvailability = 'Preview mode';
        statusText.textContent = assistantAvailability;
        status.title = 'The live assistant connection is not configured yet.';
      }
    } catch {
      assistantAvailability = 'Offline';
      statusText.textContent = assistantAvailability;
      status.title = 'Eve could not reach the assistant service.';
    }
  }

  function openPanel() {
    isOpen = true;
    refreshAssistantStatus();
    document.body.classList.add('eve-chat-open');
    document.querySelector('.eve-identity')?.classList.add('is-chat-hidden');
    launcher.setAttribute('aria-hidden', 'true');
    launcher.tabIndex = -1;
    panel.classList.add('is-open');
    backdrop?.classList.add('is-visible');
    panel.setAttribute('aria-hidden', 'false');
    launcher.setAttribute('aria-expanded', 'true');
    launcher.setAttribute('aria-label', 'Close Eve assistant');
    window.setTimeout(() => {
      if (!isBusy && window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }, 160);
  }

  function closePanel() {
    if (isBusy) abortController?.abort();
    isOpen = false;
    document.body.classList.remove('eve-chat-open');
    document.querySelector('.eve-identity')?.classList.remove('is-chat-hidden');
    launcher.removeAttribute('aria-hidden');
    launcher.tabIndex = 0;
    panel.classList.remove('is-open');
    backdrop?.classList.remove('is-visible');
    panel.setAttribute('aria-hidden', 'true');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.setAttribute('aria-label', 'Open Eve assistant');
    window.setTimeout(() => launcher.focus({ preventScroll: true }), 190);
  }

  launcher.addEventListener('click', () => {
    isOpen ? closePanel() : openPanel();
  });
  closeButton.addEventListener('click', closePanel);
  backdrop?.addEventListener('click', closePanel);
  newChatButton.addEventListener('click', clearConversation);
  document.addEventListener('keydown', (event) => {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closePanel();
      return;
    }
    if (event.key === 'Tab') {
      const focusable = [...panel.querySelectorAll('button:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
        .filter((node) => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden');
      if (!focusable.length) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  async function readAssistantStream(response, onDelta, onStatus) {
    if (!response.body) throw new Error('Streaming is unavailable in this browser.');
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let reply = '';
    let sources = [];
    let streamError = '';
    let complete = false;

    function consume(block) {
      let eventName = 'message';
      const data = [];
      for (const line of block.split(/\r?\n/)) {
        if (line.startsWith('event:')) eventName = line.slice(6).trim();
        else if (line.startsWith('data:')) data.push(line.slice(5).trim());
      }
      if (!data.length) return;
      let payload;
      try { payload = JSON.parse(data.join('\n')); } catch { return; }
      if (eventName === 'delta' && typeof payload.delta === 'string') {
        reply += payload.delta;
        onDelta(payload.delta, reply);
      } else if (eventName === 'status' && payload.text) {
        onStatus(payload.text);
      } else if (eventName === 'sources' && Array.isArray(payload.sources)) {
        sources = payload.sources;
      } else if (eventName === 'error') {
        streamError = payload.message || 'Eve could not complete this response.';
      } else if (eventName === 'done') {
        complete = true;
      }
    }

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let boundary;
      while ((boundary = buffer.search(/\r?\n\r?\n/)) !== -1) {
        const block = buffer.slice(0, boundary);
        const separator = buffer.slice(boundary).match(/^\r?\n\r?\n/)[0];
        buffer = buffer.slice(boundary + separator.length);
        consume(block);
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) consume(buffer);
    if (streamError) throw new Error(streamError);
    if (!complete) throw new Error('The connection ended before Eve finished. Please try again.');
    return { reply: reply.trim(), sources };
  }

  async function submitMessage(rawText, options = {}) {
    if (isBusy) { abortController?.abort(); return; }
    const text = String(rawText || '').trim();
    if (!text) return;

    input.value = '';
    input.style.height = 'auto';
    if (!options.retry) {
      addMessage('user', text);
      appendHistory('user', text);
    }
    setBusy(true);
    abortController = new AbortController();
    const requestController = abortController;
    const typing = addTyping();
    let assistantItem = null;
    let assistantBody = null;
    let streamedText = '';
    let sources = [];

    const paintAssistant = (partial) => {
      streamedText = partial;
      panel.classList.remove('is-thinking');
      panel.classList.add('is-speaking');
      if (!assistantItem) {
        removeTyping(typing);
        assistantItem = addMessage('assistant', '');
        assistantBody = assistantItem.querySelector('.si-message-body');
      }
      if (assistantBody) assistantBody.innerHTML = renderText(partial);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    };

    try {
      const quickReply = getQuickReply(text);
      if (quickReply) {
        await new Promise(resolve => window.setTimeout(resolve, 340 + Math.random() * 260));
        if (requestController.signal.aborted) { const stopped = new Error('Stopped'); stopped.name = 'AbortError'; throw stopped; }
        removeTyping(typing);
        addMessage('assistant', quickReply);
        appendHistory('assistant', quickReply);
        return;
      }

      if (window.location.protocol === 'file:') {
        throw new Error('Open the published website to use Eve’s free AI service. The local HTML preview has no server connection.');
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: requestController.signal,
        body: JSON.stringify({ messages: conversation.slice(-12), stream: true })
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        if (response.status === 404 || response.status === 405) throw new Error('Eve’s free assistant service is not connected to this deployment yet.');
        throw new Error(payload.error || `Eve could not connect (HTTP ${response.status}).`);
      }

      const result = await readAssistantStream(response,
        (_delta, accumulated) => paintAssistant(accumulated),
        (message) => { const label = typing?.querySelector('span:last-child'); if (label) label.textContent = message; }
      );
      sources = result.sources || [];
      if (!result.reply) throw new Error('Eve could not form a reliable answer just yet. Please rephrase the question.');
      if (assistantItem) assistantItem.remove();
      else removeTyping(typing);
      // Rebuild once so copy controls and source links capture the completed answer.
      assistantItem = addMessage('assistant', result.reply, { sources });
      appendHistory('assistant', result.reply);
    } catch (error) {
      removeTyping(typing);
      if (error?.name === 'AbortError') {
        if (assistantItem && assistantBody?.textContent) {
          appendHistory('assistant', streamedText || assistantBody.textContent);
        } else {
          addMessage('assistant', 'No problem — I stopped that response.');
          appendHistory('assistant', 'No problem — I stopped that response.');
        }
      } else {
        const message = error?.message || 'Something went wrong. Please try again.';
        if (assistantItem) assistantItem.remove();
        addMessage('assistant', message, { retryText: text, isError: true });
      }
    } finally {
      if (abortController === requestController) setBusy(false);
      if (isOpen && !isBusy) input.focus({ preventScroll: true });
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (isBusy) { abortController?.abort(); return; }
    submitMessage(input.value);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); form.requestSubmit(); }
  });
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = `${Math.min(136, input.scrollHeight)}px`;
  });

  // Restore this tab's recent conversation without writing it to a server-side database.
  if (conversation.length) {
    conversation.forEach((message) => addMessage(message.role, message.content));
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }
  bindSuggestions();
})();
