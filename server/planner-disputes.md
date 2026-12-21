# Sale Planner release controls

The owner authorized INR and USD checkout on 22 December 2026 with mandatory provider reconciliation. This does not assert webhook delivery, independent assessment, USD capture or settlement.

The release manifest pins both terms for each currency. A missing environment switch allows the explicit release. PLANNER_SELL_INR or PLANNER_SELL_USD set to paused blocks that currency. Any defined value other than approved-v1 blocks the currency. Empty the manifest to stop all new sales. Preserve existing pass recovery and verify both checkout and pricing availability after changes.

Production requires the approved origin, live credentials, ledger and separate signed webhook secret. Query Razorpay disputes before every new or resumed checkout and every payment confirmation, restore and export. Reject incomplete results and failed reads. Never mark delivery verified based on a successful read. Check incoming signed notifications separately. Keep the six payment.dispute events on /api/planner-dispute. Keep test data, keys and deployments separate.

## Operations

Review dispute deadlines and delivery failures daily in Razorpay. No autonomous submissions, acceptances or refunds. A signed notification can restrict a matching payment but cannot grant access. On use the server checks up to five pages of disputes. Every held dispute must be confirmed won, with the same order, captured payment and no refund. Closed or ambiguous cases require merchant review. A payment outage or incomplete list must block fulfillment without spending a credit. Never ask support users to send pass codes or card data.
