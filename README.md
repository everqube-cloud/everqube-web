# Everqube checkout sandbox

Isolated snapshot of release edfd25f. Never merge this branch to main. Refresh from reviewed production code and reapply test isolation. No live secrets, site analytics, live webhooks or customer database. No live prices are charged.

Run node tests/planner-flow.mjs with Node 24 for offline tests. The optional hosted adapter requires a dedicated test-only deployment, a separate PREPROD_PLANNER_DB initialized with server/pass-ledger.sql, PREPROD_RAZORPAY_TEST_KEY_ID with test prefix, PREPROD_RAZORPAY_TEST_KEY_SECRET and PREPROD_PLANNER_DISPUTE_SECRET. Use access controls before enabling hosted tests. Never grant unrelated preview builds access to these credentials.
