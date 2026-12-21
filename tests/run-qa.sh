#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
: "${ZIP:?Set ZIP to the absolute path of the private Margin Audit 1.0 archive}"
test -f "$ZIP"
node --test tests/edges.cjs
node tests/calculators.cjs
node tests/sale-planner.cjs
node tests/campaign.cjs
node tests/wholesale.cjs
node tests/passes.mjs
node tests/planner-flow.mjs
node tests/pro-ui.mjs
node tests/commercial.mjs
node tests/growth.cjs
node tests/public-pages.cjs
node tests/offline.cjs
node tests/security.mjs
python3 tests/site-check.py
node tests/audit-csv.cjs "$ZIP"
for suite in private-product purchase confirmation purchase-page; do
 node "tests/$suite.mjs" "$ZIP"
done
