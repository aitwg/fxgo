import { CURRENCIES, getCurrency } from './currencies.js';
import { renderFlagSvg } from './flags.js';
import {
  CalculatorEngine,
  formatConvertedAmount,
  cleanFloat,
} from './calculator.js';
import {
  loadCachedRates,
  loadCustomRates,
  saveCustomRate,
  fetchLiveRates,
  getExchangeRate,
  formatRateDisplay,
} from './rates.js';

const PREFS_KEY = 'moneyswap.prefs.v1';

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        currencies: Array.isArray(parsed.currencies) && parsed.currencies.length === 2
          ? parsed.currencies
          : ['EUR', 'TWD'],
        activeRow: parsed.activeRow === 1 ? 1 : 0,
        precision: ['auto', '0', '2', '4'].includes(parsed.precision) ? parsed.precision : 'auto',
      };
    }
  } catch {
    // ignore
  }
  return {
    currencies: ['EUR', 'TWD'],
    activeRow: 0,
    precision: 'auto',
  };
}

function savePrefs(state) {
  try {
    localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        currencies: state.currencies,
        activeRow: state.activeRow,
        precision: state.precision,
      })
    );
  } catch {
    // ignore
  }
}

// Application state
const prefs = loadPrefs();
const cachedRates = loadCachedRates();

const state = {
  currencies: prefs.currencies, // [topCode, bottomCode]
  activeRow: prefs.activeRow,   // 0 or 1
  precision: prefs.precision,   // 'auto' | '0' | '2' | '4'
  rates: cachedRates.rates,
  updatedAt: cachedRates.updatedAt,
  source: cachedRates.source,
  customRates: loadCustomRates(),
  pickerTargetRow: 0,
  isRefreshing: false,
};

const calculator = new CalculatorEngine('122');

// DOM references
const rowEls = [document.getElementById('row-0'), document.getElementById('row-1')];
const flagEls = [document.getElementById('flag-0'), document.getElementById('flag-1')];
const codeEls = [document.getElementById('code-0'), document.getElementById('code-1')];
const amountEls = [document.getElementById('amount-0'), document.getElementById('amount-1')];
const hintEls = [document.getElementById('hint-0'), document.getElementById('hint-1')];

const rateDisplayEl = document.getElementById('rate-display');
const rateCustomDotEl = document.getElementById('rate-custom-dot');
const keypadEl = document.querySelector('.keypad');
const swapKeyEl = keypadEl.querySelector('[data-action="swap"]');

const currencyDialog = document.getElementById('currency-dialog');
const currencySearchInput = document.getElementById('currency-search');
const currencyListEl = document.getElementById('currency-list');

const infoDialog = document.getElementById('info-dialog');
const infoCurrentRateEl = document.getElementById('info-current-rate');
const infoSourceEl = document.getElementById('info-source');
const infoUpdatedEl = document.getElementById('info-updated');
const btnRefreshRates = document.getElementById('btn-refresh-rates');
const refreshSpinner = document.getElementById('refresh-spinner');
const refreshBtnText = document.getElementById('refresh-btn-text');

const customRateForm = document.getElementById('custom-rate-form');
const customRateLabel = document.getElementById('custom-rate-label');
const customRateInput = document.getElementById('custom-rate-input');
const customRateTarget = document.getElementById('custom-rate-target');
const btnResetCustomRate = document.getElementById('btn-reset-custom-rate');
const precisionControl = document.getElementById('precision-control');

const btnShare = document.getElementById('btn-share');
const btnRateStatus = document.getElementById('btn-rate-status');
const btnInfo = document.getElementById('btn-info');
const toastEl = document.getElementById('toast');

let toastTimer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2200);
}

function applyDynamicFontSize(el, text) {
  el.classList.remove('is-len-md', 'is-len-lg', 'is-len-xl');
  const len = text.length;
  if (len >= 15) {
    el.classList.add('is-len-xl');
  } else if (len >= 11) {
    el.classList.add('is-len-lg');
  } else if (len >= 8) {
    el.classList.add('is-len-md');
  }
}

function formatUpdatedTime(ts) {
  if (!ts) return '離線預設（點此同步）';
  try {
    return new Intl.DateTimeFormat('zh-TW', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleString();
  }
}

function getActivePair() {
  const fromIdx = state.activeRow;
  const toIdx = 1 - state.activeRow;
  return {
    fromIdx,
    toIdx,
    fromCode: state.currencies[fromIdx],
    toCode: state.currencies[toIdx],
  };
}

function renderFlagsAndCodes() {
  for (let i = 0; i < 2; i += 1) {
    const code = state.currencies[i];
    if (codeEls[i].textContent !== code || !flagEls[i].innerHTML) {
      codeEls[i].textContent = code;
      flagEls[i].innerHTML = renderFlagSvg(code, 44);
    }
    rowEls[i].classList.toggle('is-active', state.activeRow === i);
  }
}

function render() {
  renderFlagsAndCodes();

  const { fromIdx, toIdx, fromCode, toCode } = getActivePair();
  const { rate, isCustom } = getExchangeRate(fromCode, toCode, state.rates, state.customRates);
  const activeDisplay = calculator.getDisplayString();
  const activeVal = calculator.getNumericValue();

  // Active row display
  amountEls[fromIdx].textContent = activeDisplay;
  applyDynamicFontSize(amountEls[fromIdx], activeDisplay);

  if (calculator.hasExpression() && activeVal !== null) {
    const fromCur = getCurrency(fromCode);
    hintEls[fromIdx].textContent = `= ${formatConvertedAmount(activeVal, fromCur.defaultDecimals, 'auto')}`;
  } else {
    hintEls[fromIdx].textContent = '';
  }

  // Converted target row display
  const targetCur = getCurrency(toCode);
  let convertedText = '—';
  if (activeVal !== null) {
    const convertedVal = activeVal * rate;
    convertedText = formatConvertedAmount(convertedVal, targetCur.defaultDecimals, state.precision);
  }
  amountEls[toIdx].textContent = convertedText;
  applyDynamicFontSize(amountEls[toIdx], convertedText);
  hintEls[toIdx].textContent = '';

  // Bottom bar rate text (always shows 1 activeFrom = X activeTo, matching screenshot)
  const rateStr = `1 ${fromCode} = ${formatRateDisplay(rate)} ${toCode}`;
  rateDisplayEl.textContent = rateStr;
  rateCustomDotEl.hidden = !isCustom;

  // Keep info dialog synced if open
  if (infoDialog.open) {
    renderInfoDialog();
  }
}

function renderInfoDialog() {
  const { fromCode, toCode } = getActivePair();
  const { rate, isCustom } = getExchangeRate(fromCode, toCode, state.rates, state.customRates);

  infoCurrentRateEl.textContent = `1 ${fromCode} = ${formatRateDisplay(rate)} ${toCode}${isCustom ? '（自訂）' : ''}`;
  infoSourceEl.textContent = isCustom
    ? '使用者自訂匯率'
    : state.source === 'fallback'
      ? '內建離線匯率'
      : state.source;
  infoUpdatedEl.textContent = formatUpdatedTime(state.updatedAt);

  customRateLabel.textContent = `1 ${fromCode} =`;
  customRateTarget.textContent = toCode;
  if (document.activeElement !== customRateInput) {
    customRateInput.placeholder = formatRateDisplay(rate);
    customRateInput.value = isCustom ? String(cleanFloat(rate)) : '';
  }

  for (const btn of precisionControl.querySelectorAll('.seg-btn')) {
    btn.classList.toggle('is-active', btn.dataset.precision === state.precision);
  }
}

function switchActiveRow(newRow) {
  if (newRow === state.activeRow) return;

  const { fromCode, toCode } = getActivePair();
  const { rate } = getExchangeRate(fromCode, toCode, state.rates, state.customRates);
  const currentVal = calculator.getNumericValue();

  state.activeRow = newRow;
  if (currentVal !== null) {
    const targetCur = getCurrency(toCode);
    const decimals = state.precision === 'auto' ? targetCur.defaultDecimals : Number(state.precision);
    const converted = currentVal * rate;
    const rounded = Number(converted.toFixed(Math.min(decimals, 4)));
    calculator.setValue(rounded);
  }
  savePrefs(state);
  render();
}

function swapCurrencies() {
  state.currencies = [state.currencies[1], state.currencies[0]];
  savePrefs(state);

  // Subtle swap animation
  swapKeyEl.classList.toggle('is-rotating');
  for (const el of rowEls) {
    el.classList.remove('is-swapping');
    void el.offsetWidth;
    el.classList.add('is-swapping');
  }

  render();
}

function renderCurrencyList(query = '') {
  const q = query.trim().toLowerCase();
  const targetRow = state.pickerTargetRow;
  const currentCode = state.currencies[targetRow];
  const pairedCode = state.currencies[1 - targetRow];

  const filtered = CURRENCIES.filter((c) => {
    if (!q) return true;
    return (
      c.code.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      c.englishName.toLowerCase().includes(q)
    );
  });

  if (filtered.length === 0) {
    currencyListEl.innerHTML = '<div class="empty-search">找不到符合的貨幣</div>';
    return;
  }

  const renderGroup = (label, items) => {
    if (items.length === 0) return '';
    const rows = items
      .map((cur) => {
        const isSelected = cur.code === currentCode;
        const { rate } = getExchangeRate(cur.code, pairedCode, state.rates, state.customRates);
        const rateLabel = cur.code === pairedCode
          ? '目前配對幣別'
          : `1 ${cur.code} = ${formatRateDisplay(rate)} ${pairedCode}`;
        return `
          <button
            type="button"
            class="currency-option${isSelected ? ' is-selected' : ''}"
            data-code="${cur.code}"
            role="option"
            aria-selected="${isSelected}"
          >
            <span class="currency-option-flag">${renderFlagSvg(cur.code, 34)}</span>
            <span class="currency-option-meta">
              <span class="currency-option-top">
                <span class="currency-option-code">${cur.code}</span>
                <span class="currency-option-name">${cur.name}</span>
              </span>
              <span class="currency-option-en">${cur.englishName}</span>
            </span>
            <span class="currency-option-right">
              <span class="currency-option-rate">${rateLabel}</span>
              ${isSelected ? '<span class="currency-option-check">✓</span>' : ''}
            </span>
          </button>
        `;
      })
      .join('');
    return `${label ? `<div class="currency-group-label">${label}</div>` : ''}${rows}`;
  };

  if (q) {
    currencyListEl.innerHTML = renderGroup('搜尋結果', filtered);
  } else {
    const popular = filtered.filter((c) => c.popular);
    const others = filtered.filter((c) => !c.popular);
    currencyListEl.innerHTML =
      renderGroup('常用貨幣', popular) + renderGroup('其他貨幣', others);
  }
}

function openCurrencyPicker(rowIdx) {
  state.pickerTargetRow = rowIdx;
  currencySearchInput.value = '';
  renderCurrencyList('');
  currencyDialog.showModal();
  requestAnimationFrame(() => {
    currencySearchInput.focus();
  });
}

function selectCurrency(code) {
  const targetRow = state.pickerTargetRow;
  const otherRow = 1 - targetRow;

  if (state.currencies[otherRow] === code) {
    // Selecting the other row's currency swaps them cleanly
    state.currencies = [state.currencies[1], state.currencies[0]];
  } else {
    state.currencies[targetRow] = code;
  }

  savePrefs(state);
  currencyDialog.close();
  render();
}

async function refreshRates(silent = false) {
  if (state.isRefreshing) return;
  state.isRefreshing = true;
  btnRefreshRates.disabled = true;
  refreshSpinner.hidden = false;
  refreshBtnText.textContent = '更新匯率中...';

  const result = await fetchLiveRates();

  state.isRefreshing = false;
  btnRefreshRates.disabled = false;
  refreshSpinner.hidden = true;
  refreshBtnText.textContent = '立即更新即時匯率';

  if (result) {
    state.rates = result.rates;
    state.updatedAt = result.updatedAt;
    state.source = result.source;
    render();
    if (!silent) showToast('已更新最新即時匯率');
  } else if (!silent) {
    showToast('無法連線取得匯率，維持目前匯率');
  }
}

async function shareOrCopyResult() {
  const { fromIdx, toIdx, fromCode, toCode } = getActivePair();
  const { rate } = getExchangeRate(fromCode, toCode, state.rates, state.customRates);
  const fromText = amountEls[fromIdx].textContent;
  const toText = amountEls[toIdx].textContent;
  const summary = `${fromText} ${fromCode} = ${toText} ${toCode} (1 ${fromCode} = ${formatRateDisplay(rate)} ${toCode})`;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(summary);
      showToast(`已複製：${fromText} ${fromCode} = ${toText} ${toCode}`);
      return;
    } catch {
      // Fall through to legacy copy or share
    }
  }

  if (navigator.share) {
    try {
      await navigator.share({ title: 'MoneySwap 匯率換算', text: summary });
      return;
    } catch {
      // User dismissed share sheet
    }
  }

  showToast(summary);
}

// ===========================
// Event Listeners
// ===========================

// Currency selector & active row switching
document.querySelectorAll('[data-select-row]').forEach((btn) => {
  btn.addEventListener('click', () => {
    openCurrencyPicker(Number(btn.dataset.selectRow));
  });
});

document.querySelectorAll('[data-activate-row]').forEach((btn) => {
  btn.addEventListener('click', () => {
    switchActiveRow(Number(btn.dataset.activateRow));
  });
});

// Keypad clicks
keypadEl.addEventListener('click', (event) => {
  const keyBtn = event.target.closest('.key');
  if (!keyBtn) return;

  const { digit, operator, action } = keyBtn.dataset;
  if (digit !== undefined) {
    calculator.inputDigit(digit);
  } else if (operator !== undefined) {
    calculator.inputOperator(operator);
  } else if (action === 'decimal') {
    calculator.inputDecimal();
  } else if (action === 'clear') {
    calculator.clear();
  } else if (action === 'backspace') {
    calculator.backspace();
  } else if (action === 'percent') {
    calculator.inputPercent();
  } else if (action === 'equals') {
    calculator.evaluate();
  } else if (action === 'swap') {
    swapCurrencies();
    return;
  }

  render();
});

// Currency picker interactions
currencySearchInput.addEventListener('input', (e) => {
  renderCurrencyList(e.target.value);
});

currencyListEl.addEventListener('click', (e) => {
  const option = e.target.closest('.currency-option');
  if (!option) return;
  selectCurrency(option.dataset.code);
});

// Bottom bar actions
btnShare.addEventListener('click', () => {
  shareOrCopyResult();
});

const openInfoModal = () => {
  renderInfoDialog();
  infoDialog.showModal();
};

btnRateStatus.addEventListener('click', openInfoModal);
btnInfo.addEventListener('click', openInfoModal);

// Info modal actions
btnRefreshRates.addEventListener('click', () => {
  refreshRates(false);
});

customRateForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const raw = Number(customRateInput.value);
  if (!Number.isFinite(raw) || raw <= 0) {
    showToast('請輸入大於 0 的有效匯率');
    return;
  }
  const { fromCode, toCode } = getActivePair();
  state.customRates = saveCustomRate(fromCode, toCode, raw);
  render();
  showToast(`已套用自訂匯率：1 ${fromCode} = ${formatRateDisplay(raw)} ${toCode}`);
});

btnResetCustomRate.addEventListener('click', () => {
  const { fromCode, toCode } = getActivePair();
  state.customRates = saveCustomRate(fromCode, toCode, null);
  customRateInput.value = '';
  render();
  showToast('已恢復使用即時匯率');
});

precisionControl.addEventListener('click', (e) => {
  const btn = e.target.closest('.seg-btn');
  if (!btn) return;
  state.precision = btn.dataset.precision;
  savePrefs(state);
  render();
});

// Dialog close buttons & backdrop click-to-dismiss
for (const dialog of [currencyDialog, infoDialog]) {
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('[data-close-dialog]')) {
      dialog.close();
    }
  });
}

// Desktop keyboard support with visual key flash
function flashKey(selector) {
  const el = keypadEl.querySelector(selector);
  if (!el) return;
  el.classList.add('is-pressed');
  setTimeout(() => el.classList.remove('is-pressed'), 120);
}

window.addEventListener('keydown', (e) => {
  if (currencyDialog.open || infoDialog.open) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;

  const key = e.key;
  if (/^[0-9]$/.test(key)) {
    e.preventDefault();
    calculator.inputDigit(key);
    flashKey(`[data-digit="${key}"]`);
    render();
  } else if (key === '.' || key === ',') {
    e.preventDefault();
    calculator.inputDecimal();
    flashKey('[data-action="decimal"]');
    render();
  } else if (['+', '-', '*', '/'].includes(key)) {
    e.preventDefault();
    calculator.inputOperator(key);
    flashKey(`[data-operator="${key}"]`);
    render();
  } else if (key === 'Enter' || key === '=') {
    e.preventDefault();
    calculator.evaluate();
    flashKey('[data-action="equals"]');
    render();
  } else if (key === 'Backspace') {
    e.preventDefault();
    calculator.backspace();
    flashKey('[data-action="backspace"]');
    render();
  } else if (key === 'Escape' || key === 'c' || key === 'C' || key === 'Delete') {
    e.preventDefault();
    calculator.clear();
    flashKey('[data-action="clear"]');
    render();
  } else if (key === '%') {
    e.preventDefault();
    calculator.inputPercent();
    flashKey('[data-action="percent"]');
    render();
  } else if (key === 's' || key === 'S') {
    e.preventDefault();
    flashKey('[data-action="swap"]');
    swapCurrencies();
  }
});

// Initial render + silent background live rate sync if cache is stale
render();
if (!cachedRates.isFresh) {
  refreshRates(true);
}
