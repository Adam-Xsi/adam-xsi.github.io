(function (root) {
  'use strict';
  const CONSTANTS = Object.freeze({
    rateConstant: 0.02,
    activationEnergyEv: 0.5,
    boltzmannEvPerK: 8.617e-5,
    depositionFactor: 0.3
  });
  const LIMITS = Object.freeze({
    temperatureK: Object.freeze([300, 800]),
    pressurePa: Object.freeze([10, 200]),
    processTimeS: Object.freeze([10, 300]),
    gasFlowSccm: Object.freeze([10, 300])
  });

  function finite(value, label) {
    if (!Number.isFinite(value)) throw new TypeError(label + ' must be a finite number.');
  }
  function within(value, bounds, label) {
    finite(value, label);
    if (value < bounds[0] || value > bounds[1]) {
      throw new RangeError(label + ' must be between ' + bounds[0] + ' and ' + bounds[1] + '.');
    }
  }
  function validate(parameters) {
    if (!parameters || typeof parameters !== 'object') throw new TypeError('A parameter object is required.');
    within(parameters.temperature, LIMITS.temperatureK, 'Temperature');
    within(parameters.pressure, LIMITS.pressurePa, 'Pressure');
    within(parameters.time, LIMITS.processTimeS, 'Process time');
    within(parameters.gasFlow, LIMITS.gasFlowSccm, 'Gas flow');
    return parameters;
  }
  function etchRate(temperature, pressure, gasFlow) {
    within(temperature, LIMITS.temperatureK, 'Temperature');
    within(pressure, LIMITS.pressurePa, 'Pressure');
    within(gasFlow, LIMITS.gasFlowSccm, 'Gas flow');
    return CONSTANTS.rateConstant * gasFlow *
      Math.exp(-CONSTANTS.activationEnergyEv / (CONSTANTS.boltzmannEvPerK * temperature)) *
      Math.sqrt(pressure / 100);
  }
  function depositionThickness(temperature, pressure, time, gasFlow) {
    within(time, LIMITS.processTimeS, 'Process time');
    return etchRate(temperature, pressure, gasFlow) * CONSTANTS.depositionFactor * time;
  }
  function calculate(parameters) {
    validate(parameters);
    const rate = etchRate(parameters.temperature, parameters.pressure, parameters.gasFlow);
    return Object.freeze({
      etchRateNmPerSecond: rate,
      depositedThicknessNm: rate * CONSTANTS.depositionFactor * parameters.time,
      parameters: Object.freeze({ ...parameters })
    });
  }
  const api = Object.freeze({ CONSTANTS, LIMITS, validate, etchRate, depositionThickness, calculate });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.ProcessModel = api;
})(typeof window !== 'undefined' ? window : null);
