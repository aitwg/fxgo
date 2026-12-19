const OPERATORS = new Set(['+', '-', '*', '/']);

const OP_SYMBOLS = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
};

const MAX_DIGITS = 12;

export function cleanFloat(num) {
  if (!Number.isFinite(num)) return NaN;
  if (Object.is(num, -0) || Math.abs(num) < 1e-12) return 0;
  return Number(num.toPrecision(12));
}

export function formatNumberToken(token) {
  if (token === '' || token === '-') return token;
  const isNegative = token.startsWith('-');
  const raw = isNegative ? token.slice(1) : token;
  const [intPart, decPart] = raw.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sign = isNegative ? '−' : '';
  if (decPart !== undefined) {
    return `${sign}${formattedInt}.${decPart}`;
  }
  return `${sign}${formattedInt}`;
}

export function formatConvertedAmount(value, decimals = 2, mode = 'auto') {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '—';
  }
  const cleaned = cleanFloat(value);
  let maxFrac = decimals;
  let minFrac = 0;

  if (mode === '0') {
    maxFrac = 0;
    minFrac = 0;
  } else if (mode === '2') {
    maxFrac = 2;
    minFrac = 2;
  } else if (mode === '4') {
    maxFrac = 4;
    minFrac = 0;
  } else {
    // 'auto': smart formatting based on currency default & magnitude
    if (cleaned === 0) {
      maxFrac = 0;
      minFrac = 0;
    } else if (Math.abs(cleaned) < 0.01) {
      maxFrac = 6;
    } else if (Math.abs(cleaned) < 1) {
      maxFrac = Math.max(decimals, 4);
    } else {
      maxFrac = decimals;
    }
  }

  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
  }).format(cleaned);
}

/**
 * Evaluates a tokenized arithmetic expression with standard precedence (* and / before + and -).
 * Trailing dangling operators are ignored for live evaluation.
 */
export function evaluateTokens(tokens) {
  if (!tokens || tokens.length === 0) return 0;

  const working = [...tokens];
  while (working.length > 0 && OPERATORS.has(working[working.length - 1])) {
    working.pop();
  }
  if (working.length === 0) return 0;

  // First pass: * and /
  const pass1 = [];
  let i = 0;
  while (i < working.length) {
    const tok = working[i];
    if (tok === '*' || tok === '/') {
      const left = pass1.pop();
      const right = Number(working[i + 1]);
      if (!Number.isFinite(left) || !Number.isFinite(right)) return NaN;
      if (tok === '/' && right === 0) return NaN;
      const res = tok === '*' ? left * right : left / right;
      pass1.push(cleanFloat(res));
      i += 2;
    } else if (tok === '+' || tok === '-') {
      pass1.push(tok);
      i += 1;
    } else {
      const num = Number(tok);
      if (!Number.isFinite(num)) return NaN;
      pass1.push(num);
      i += 1;
    }
  }

  // Second pass: + and -
  let result = pass1[0];
  for (let j = 1; j < pass1.length; j += 2) {
    const op = pass1[j];
    const right = pass1[j + 1];
    if (op === '+') result = cleanFloat(result + right);
    else if (op === '-') result = cleanFloat(result - right);
  }

  return cleanFloat(result);
}

export class CalculatorEngine {
  constructor(initialValue = '122') {
    this.tokens = [String(initialValue)];
    this.justEvaluated = false;
    this.error = null;
  }

  reset(value = '0') {
    this.tokens = [String(value)];
    this.justEvaluated = false;
    this.error = null;
  }

  setValue(num) {
    if (!Number.isFinite(num)) {
      this.reset('0');
      return;
    }
    const cleaned = cleanFloat(num);
    this.tokens = [String(cleaned)];
    this.justEvaluated = true;
    this.error = null;
  }

  inputDigit(digit) {
    if (!/^[0-9]$/.test(digit)) return;

    if (this.error) {
      this.reset(digit);
      return;
    }

    if (this.justEvaluated && this.tokens.length === 1) {
      this.tokens = [digit];
      this.justEvaluated = false;
      return;
    }

    this.justEvaluated = false;
    const lastIdx = this.tokens.length - 1;
    const last = this.tokens[lastIdx];

    if (OPERATORS.has(last)) {
      this.tokens.push(digit);
      return;
    }

    const digitCount = last.replace(/[^0-9]/g, '').length;
    if (digitCount >= MAX_DIGITS) return;

    if (last === '0') {
      this.tokens[lastIdx] = digit;
    } else if (last === '-0') {
      this.tokens[lastIdx] = `-${digit}`;
    } else {
      this.tokens[lastIdx] = last + digit;
    }
  }

  inputDecimal() {
    if (this.error) {
      this.reset('0.');
      return;
    }

    if (this.justEvaluated && this.tokens.length === 1) {
      this.tokens = ['0.'];
      this.justEvaluated = false;
      return;
    }

    this.justEvaluated = false;
    const lastIdx = this.tokens.length - 1;
    const last = this.tokens[lastIdx];

    if (OPERATORS.has(last)) {
      this.tokens.push('0.');
      return;
    }

    if (!last.includes('.')) {
      this.tokens[lastIdx] = `${last}.`;
    }
  }

  inputOperator(op) {
    if (!OPERATORS.has(op)) return;

    if (this.error) {
      this.reset('0');
    }

    this.justEvaluated = false;
    const lastIdx = this.tokens.length - 1;
    const last = this.tokens[lastIdx];

    if (OPERATORS.has(last)) {
      this.tokens[lastIdx] = op;
      return;
    }

    // Trim dangling decimal point before pushing operator
    if (last.endsWith('.')) {
      this.tokens[lastIdx] = last.slice(0, -1) || '0';
    }

    this.tokens.push(op);
  }

  inputPercent() {
    if (this.error) return;

    const lastIdx = this.tokens.length - 1;
    const last = this.tokens[lastIdx];
    if (OPERATORS.has(last)) return;

    const currentVal = Number(last);
    if (!Number.isFinite(currentVal)) return;

    let newVal;
    if (this.tokens.length >= 3) {
      const prevOp = this.tokens[lastIdx - 1];
      if (prevOp === '+' || prevOp === '-') {
        const baseVal = evaluateTokens(this.tokens.slice(0, lastIdx - 1));
        newVal = cleanFloat(baseVal * (currentVal / 100));
      } else {
        newVal = cleanFloat(currentVal / 100);
      }
    } else {
      newVal = cleanFloat(currentVal / 100);
    }

    this.tokens[lastIdx] = String(newVal);
    this.justEvaluated = false;
  }

  backspace() {
    if (this.error) {
      this.reset('0');
      return;
    }

    this.justEvaluated = false;
    const lastIdx = this.tokens.length - 1;
    const last = this.tokens[lastIdx];

    if (OPERATORS.has(last)) {
      this.tokens.pop();
      return;
    }

    if (last.length > 1) {
      const next = last.slice(0, -1);
      if (next === '-' || next === '') {
        if (this.tokens.length === 1) {
          this.tokens[0] = '0';
        } else {
          this.tokens.pop();
        }
      } else {
        this.tokens[lastIdx] = next;
      }
    } else if (this.tokens.length > 1) {
      this.tokens.pop();
    } else {
      this.tokens[0] = '0';
    }
  }

  clear() {
    this.reset('0');
  }

  evaluate() {
    if (this.error) {
      this.reset('0');
      return 0;
    }

    const result = evaluateTokens(this.tokens);
    if (!Number.isFinite(result)) {
      this.error = '錯誤';
      return null;
    }

    this.tokens = [String(result)];
    this.justEvaluated = true;
    return result;
  }

  hasExpression() {
    return this.tokens.length > 1;
  }

  getNumericValue() {
    if (this.error) return null;
    const val = evaluateTokens(this.tokens);
    return Number.isFinite(val) ? val : null;
  }

  getDisplayString() {
    if (this.error) return this.error;
    return this.tokens
      .map((tok) => (OPERATORS.has(tok) ? ` ${OP_SYMBOLS[tok]} ` : formatNumberToken(tok)))
      .join('');
  }
}
