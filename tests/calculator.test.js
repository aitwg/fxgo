import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CalculatorEngine,
  evaluateTokens,
  formatConvertedAmount,
  formatNumberToken,
} from '../src/calculator.js';
import { getExchangeRate, formatRateDisplay } from '../src/rates.js';
import { FALLBACK_RATES_USD } from '../src/currencies.js';

test('default initial state matches EUR 122 -> TWD 4,311', () => {
  const calc = new CalculatorEngine('122');
  assert.equal(calc.getDisplayString(), '122');
  assert.equal(calc.getNumericValue(), 122);

  const { rate } = getExchangeRate('EUR', 'TWD', FALLBACK_RATES_USD);
  assert.equal(formatRateDisplay(rate), '35.33');
  const twd = 122 * rate;
  assert.equal(formatConvertedAmount(twd, 0, 'auto'), '4,311');
});

test('basic arithmetic and operator precedence', () => {
  const calc = new CalculatorEngine('0');
  calc.inputDigit('1');
  calc.inputDigit('0');
  calc.inputOperator('+');
  calc.inputDigit('2');
  calc.inputDigit('0');
  calc.inputOperator('*');
  calc.inputDigit('3');

  assert.equal(calc.getDisplayString(), '10 + 20 × 3');
  assert.equal(calc.getNumericValue(), 70);
  assert.equal(calc.evaluate(), 70);
  assert.equal(calc.getDisplayString(), '70');
});

test('floating point precision avoids IEEE-754 artifacts', () => {
  assert.equal(evaluateTokens(['0.1', '+', '0.2']), 0.3);
  assert.equal(evaluateTokens(['19.99', '*', '3']), 59.97);
});

test('percent behaves intuitively for additive and standalone calculations', () => {
  // 200 + 10% = 220
  const calc = new CalculatorEngine('200');
  calc.inputOperator('+');
  calc.inputDigit('1');
  calc.inputDigit('0');
  calc.inputPercent();
  assert.equal(calc.getNumericValue(), 220);

  // Standalone 50% = 0.5
  const calc2 = new CalculatorEngine('50');
  calc2.inputPercent();
  assert.equal(calc2.getNumericValue(), 0.5);
});

test('division by zero sets error state and recovers cleanly', () => {
  const calc = new CalculatorEngine('10');
  calc.inputOperator('/');
  calc.inputDigit('0');
  assert.equal(calc.evaluate(), null);
  assert.equal(calc.getDisplayString(), '錯誤');

  calc.inputDigit('5');
  assert.equal(calc.getDisplayString(), '5');
  assert.equal(calc.getNumericValue(), 5);
});

test('backspace navigates across digits and operators cleanly', () => {
  const calc = new CalculatorEngine('122');
  calc.inputOperator('+');
  calc.inputDigit('5');
  assert.equal(calc.getDisplayString(), '122 + 5');

  calc.backspace();
  assert.equal(calc.getDisplayString(), '122 + ');
  calc.backspace();
  assert.equal(calc.getDisplayString(), '122');
  calc.backspace();
  assert.equal(calc.getDisplayString(), '12');
  calc.backspace();
  calc.backspace();
  assert.equal(calc.getDisplayString(), '0');
});

test('operator replacement and decimal handling', () => {
  const calc = new CalculatorEngine('0');
  calc.inputDecimal();
  calc.inputDigit('5');
  assert.equal(calc.getDisplayString(), '0.5');

  calc.inputOperator('+');
  calc.inputOperator('*');
  calc.inputDecimal();
  calc.inputDigit('2');
  assert.equal(calc.getDisplayString(), '0.5 × 0.2');
  assert.equal(calc.evaluate(), 0.1);
});

test('formatNumberToken preserves trailing dot and zeros during entry', () => {
  assert.equal(formatNumberToken('1234.'), '1,234.');
  assert.equal(formatNumberToken('1234.50'), '1,234.50');
  assert.equal(formatNumberToken('-1000000'), '−1,000,000');
});

test('custom exchange rate overrides live rate and works in reverse', () => {
  const custom = { EUR_TWD: 35.33 };
  const forward = getExchangeRate('EUR', 'TWD', FALLBACK_RATES_USD, custom);
  assert.equal(forward.rate, 35.33);
  assert.equal(forward.isCustom, true);

  const reverse = getExchangeRate('TWD', 'EUR', FALLBACK_RATES_USD, custom);
  assert.ok(Math.abs(reverse.rate - 1 / 35.33) < 1e-10);
  assert.equal(reverse.isCustom, true);
});
