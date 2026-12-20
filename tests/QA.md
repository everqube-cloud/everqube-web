# Seller release checks

Run from the web review root using Node 24, Python 3 and unzip. Keep the private ZIP outside the repository.

    ZIP=/absolute/path/to/Everqube-Margin-Audit-1.0.zip sh tests/run-qa.sh

The script stops at the first failed suite. The checkout fixture replaces external fetch calls, uses ephemeral signing values and cannot charge a card or send email.

## Hands-on scenarios

1. Open /app/#break-even as a guest. Enter 0.07, 0.03, 0.02 and 7. Expect seven units, 0.01 per unit and 0.00 profit.
2. Star the tool. Open Favorites. Expect one matching pressed star and an empty URL fragment.
3. Search a nonsense string and then RoAs on Home. Expect an empty state and then one result. Switch to Hindi and back. Expect the search to remain.
4. Reopen the tool from Recent. Change USD to INR and back. Expect the example in INR and the original seven-unit draft in USD.
5. Reset the example. Expect 150. Change language on a calculator with an incomplete or invalid entry. Expect input preservation.
6. On /pricing/ enter a Tote cost of 13.001, then correct it to 13. Expect a row warning followed by a 20.00 target.

## Browser regression

Use [the dedicated QA deployment](https://qa-suite.everqube-web.pages.dev/browser.html) and click Run checks. Repeat for warm cache. The runner uses a guest session and restores preview language and currency. It refuses to run with an existing local profile. Keep the runner outside production.

For a new candidate, create a disposable test deployment from its commit, copy tests/browser.html into site/browser.html only on the qa-suite branch, and confirm the deployed source matches the candidate. The existing QA link is pinned to its test branch and does not automatically track review-web. For a local run, copy site to an empty temporary directory, add tests/browser.html at its root and serve that directory on localhost. The browser suite checks the closed UI only. Run the server fixtures separately.

## Android

Run gradle --no-daemon testDebugUnitTest assembleDebug in android on android-beta or inspect the Kotlin CI job. Verify the debug signature and archive checksum. Before public distribution, test clean install, upgrade with matching signing identity, app restart, PIN lock, large text, keyboard and airplane mode on devices. Never uninstall an existing profile for a test without preserving required data.
