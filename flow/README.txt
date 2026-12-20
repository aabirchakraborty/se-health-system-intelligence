SOUTH EAST URGENT CARE FLOW - HOSTING NOTE FOR IT
Version built 12 December 2026. Contact: Aabir Chakraborty.

WHAT IT IS
A static web app: HTML, JavaScript and data files only. No server code, no database,
no sign-in, no installation. It makes NO internet calls: all libraries are in /vendor
(d3 7.9.0, SheetJS xlsx 0.18.5).

Data held: published, aggregate NHS England statistics (October 2026 snapshot;
monthly trends to November 2026). No patient-level or personal data.

Plans typed into the "ICB and provider plans" tab are saved only in each user's own
browser (localStorage). They are not shared between users or sent anywhere. Users move
plans between people with "Back up plans" / "Restore from back-up" (a .json file).

HOW TO HOST (any one of these)
1. Internal web server (recommended): copy the whole folder to an IIS or other static
   site, keep the folder structure, and give users the URL of index.html.
   MIME types needed: .html text/html, .js text/javascript, .json application/json.
2. Shared network drive: copy the folder; users open index.html in Edge or Chrome.
   Works, but each user's saved plans belong to that file location on that PC.
3. SharePoint Online: a document library will download index.html rather than run it.
   It needs a SharePoint Framework (SPFx) web part or another approved static host.

ACCESS
The app has no access control of its own. Restrict access with the hosting platform's
permissions (web server or SharePoint groups). A "Developer mode" switch inside the
plans tab is a convenience setting, not security.

DATA: see DATA_GUIDE.md (where every figure comes from, how to refresh it monthly,
checks) and data_dictionary.csv (every field, its meaning, source and period).

FEEDBACK: a Feedback button sits bottom right. Set feedbackEmail in config.js to the
mailbox that should receive it; left blank, it copies the text for users to email.

DO NOT load patient-identifiable or unpublished data into this version.

BROWSERS: current Edge or Chrome. Internet Explorer is not supported.

FILES
index.html            the app
*.js                  app code and data (data.js holds the published statistics)
trend.js              monthly trend data
models/               the plans module (opened inside the "ICB and provider plans" tab)
vendor/               third-party libraries (open source: d3 ISC licence; SheetJS Apache 2.0)
