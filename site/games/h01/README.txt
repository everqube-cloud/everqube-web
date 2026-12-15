EVERQUBE GAMES — provisional studio identity (not incorporated or trademark-cleared).
PROJECT H01 — INTERNAL TEST V0.2.1
Open index.html in a modern browser to play offline. For mobile installation, serve this folder on HTTPS, then use the browser install/add-to-home-screen option where supported. Browser local storage saves progress on that origin/device. No account system or real purchases are connected. Original V1 local save key is retained for updates on the same origin.

NEW: Rewards tab with optional simulated five-second rewarded video, 50 coins (3/day), ten boost rounds (2/day). Ad-free pass is a simulated one-time purchase; instantly claims the same rewards with the same daily limits. Premium items are separate simulated unlocks. No advertisements are forced during play.
Events: endless solo frontier, seven rotating environment templates, increasing difficulty capped for playability, daily expedition, daily target objective and weekly match objective. Dates reset at midnight UTC, weekly on Monday. No new art is generated on a server. Sound effects, vibration, optional in-app event messages and device notification permission/test are supported where available. Remote push notifications need an authorized push backend; this prototype only tests local notifications.

Production requirements: server-side player identity, authoritative inventory and rewards, verified ad completion callbacks, verified store purchase entitlements and restore/sync, consent and privacy controls, opt-in remote notifications, age rating and applicable app-store and India compliance. No money spent or revenue generated. Coins and trophies have no cash value.

Validation: JavaScript syntax and mocked DOM logic tests passed for ad completion/cancel, daily cap, ad-free instant rewards, persisted settings, endless stage progression, daily/weekly claims and reset, tab templates. Chromium navigation was blocked in the test environment; rendering, mobile/PWA install, audio, vibration and notification delivery are not device-tested.


TEST DEPLOYMENT: Upload the ZIP with index.html at root to a static HTTPS host. Use an access-controlled preview if available, or test locally. noindex headers do not restrict access. No production launch until both studio and game names are cleared, compliance checked, and real-device testing completed.
