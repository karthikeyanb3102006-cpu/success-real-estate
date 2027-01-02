# Current work

- [ ] Restore the missing managed Google Maps browser key (owner connection sync required), publish, and verify maps on an authorized site.
- [x] Repair listing map initialization and migrate location search to authenticated Places server calls; six tests pass and desktop/mobile preview browsing and missing-key recovery pass. Live map rendering and Places results remain unverified until the owner restores the browser key.

- [x] Repair browser connection settings and share initial listing data; verify production build and mobile/desktop preview.
- [x] Confirm live mobile/desktop home loading, real photos, listings navigation and reloads; verify private site settings and no service-worker cache.

- [x] Verify the preview build, fix typed lead updates and public enquiry saves, remove public phone disclosures, and check admin-only site settings access.
- [x] Fix the broken build (missing email import, stray tag, type errors).
- [x] Restrict property photo reads to published listings and verify the security fix.
- [x] Restrict site settings reads to admins (security fix, migration 0002).
- [x] Apply the required package security update and verify the app still builds.
- [ ] Finish lead inbox assignment, follow-up, notes and filters (inbox page still shows the old card layout; server functions are ready).
- [ ] Make the AI reply drafter available from lead enquiries (server logic ready; screen not built).
- [ ] Email alerts for new enquiries need a verified sender domain — none configured yet; alerts would go to karthikeyan.b3102006@gmail.com.
