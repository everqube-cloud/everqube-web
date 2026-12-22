# Optional Everqube seller accounts

Release is disabled by default. Existing local PIN profiles and guest tools stay separate. No customer records are imported. Supabase stores identity and optional settings. Cloudflare D1 holds pass ownership. The recovery file remains a bearer credential even after linking. One login can link one pass at a time. Unlink before replacing it. Customer deletion requests require manual handling including D1 unlink and session revocation.

## Activation

1. The seller_preferences migration was applied to everqube-core on 22 Dec 2026. Do not replay. Keep the existing signup trigger under review because it also writes game_profiles. No service key is required.
2. Apply server/seller-links.sql once to PLANNER_DB. Check the account link table exists and the live pass ledger is untouched. Do not bind the production ledger to a preview.
3. Configure Supabase Auth with exact redirect https://everqube.com/api/account, confirmation enabled and a working transactional email sender. Keep email sign-in off until delivery, abuse controls, same-browser PKCE and expiry are verified. Enable Google only after configuring its OAuth client and validating the callback. Keep account access limited to testers during rollout. Check leaked-password settings and signup trigger handling.
4. Set SELLER_ACCOUNTS=v1 on the production hostname only when ready. SELLER_EMAIL=on and SELLER_GOOGLE=on independently enable these options. Existing verified password users can sign in without either flag. For optional linked-order counts configure SELLER_ADMIN_UUID with the verified Google admin user ID. Never infer admin rights from user metadata. Counts cover linked passes only.
5. Verify with two controlled users. Save distinct preferences, sign out, re-enter on another device, check account isolation, link an existing test pass, verify that a second account cannot claim it, recheck after a simulated dispute, unlink and confirm the original code still works. Test cold cache and offline PIN access. No real charge is necessary. Run the normal QA suite and check for customer data in logs before rollout.
6. Disable SELLER_ACCOUNTS and revert web changes to roll back. Preserve both databases and the original recovery path. Fully clearing account preferences does not delete Auth identity or the payment ledger.

Account access uses an HttpOnly cookie capped at one hour without silent refresh. Do not log request bodies, OAuth query strings or cookies. Profile settings are reference values only. Report contents stay outside the profile. A failed login must never trigger a repeat purchase.
