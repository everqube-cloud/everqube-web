'use strict';
(() => {
  const batch = document.getElementById('print-batch');
  const cost = document.querySelector('#estimate input[name="cost"]');
  if (!batch || !cost) return;
  const result = document.getElementById('print-unit');
  function update(apply) {
    if (!batch.matches(':valid')) {
      result.textContent = 'Enter valid costs and at least one sellable print.';
      return;
    }
    const field = name => batch.elements.namedItem(name).valueAsNumber;
    const cents = name => Math.round(field(name) * 100);
    const count = field('quantity');
    const unit = Math.ceil(cents('bill') / count);
    const total = ((unit + cents('mailer') + cents('postage')) / 100).toFixed(2);
    result.textContent = 'Printing CA$' + (unit / 100).toFixed(2) +
      ' each · CA$' + total + ' including mailer and postage.' +
      (apply ? ' Applied to unit cost below.' : '');
    if (apply) {
      cost.value = total;
      cost.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
  batch.addEventListener('input', () => update(false));
  batch.addEventListener('submit', event => {
    event.preventDefault();
    update(true);
  });
  batch.hidden = false;
  update(false);
})();
