# Sale Planner web checkout

Leave server/planner-release.mjs empty until approval. A working Razorpay account alone cannot open either market. Existing passes retain the previous capture and refund checks during staging. A signed hold or a new order marked disputeCheck=v1 always requires the disputes API. The legacy Margin Audit delivery service is separate.

## Merchant steps

1. Use a separate isolated test environment with test credentials and test data. Never bind live credentials to a preview. The production handler rejects other origins and test keys. The Node tests simulate the gateway and do not confirm merchant API availability.
2. Confirm the account can read GET /v1/disputes with from, skip and count and a complete collection including boolean has_more. Verify both empty and paginated results. Unexpected responses block new checkout. Check the account's international currency permissions separately.
3. Put an independent random secret of at least 32 bytes in the production Cloudflare Pages secret PLANNER_DISPUTE_SECRET. Configure the same value only in the dedicated Razorpay live webhook at https://everqube.com/api/planner-dispute. Keep credentials out of chat, logs, code and screenshots. Subscribe to payment.dispute.created, payment.dispute.under_review, payment.dispute.action_required, payment.dispute.lost, payment.dispute.closed and payment.dispute.won. Leave unrelated webhook endpoints unchanged.
4. Confirm delivery with Razorpay delivery history and verify matching hold, duplicate delivery, and reconciliation in isolation. Only after successful checks set PLANNER_DISPUTES_VERIFIED=yes and redeploy. That flag applies reconciliation to earlier passes too. Keep both sales approvals off until checkout QA is accepted.
5. Verify hosted checkout, cancellation, retry, capture, delivery, refund and export with the updated browser policies in isolation. Obtain separate approval before any real charge. Confirm live settlement independently. Reopen only approved offers and update paused copy together.

## Operations

Review dispute deadlines and delivery failures daily in Razorpay. No autonomous submissions, acceptances or refunds. A signed notification can restrict a matching payment but cannot grant access. On use the server checks up to five pages of disputes. Every held dispute must be confirmed won, with the same order, captured payment and no refund. Closed or ambiguous cases require merchant review. A payment outage or incomplete list must block fulfillment without spending a credit. Never ask support users to send pass codes or card data.
