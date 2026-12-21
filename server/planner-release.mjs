// Public launch manifest. Exact product, currency, amount in paise and term must match.
// To pause purchases remove the release entries or set PLANNER_SELL_INR=paused.
// Existing customers can restore and export while sales are paused.
export const release = Object.freeze({
 'planner-in30-v1': 'INR/19900/30',
 'planner-in90-v1': 'INR/49900/90'
});
