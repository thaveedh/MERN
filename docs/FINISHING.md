# Finish and verify the assessment yourself

This repo is a working starter. I did not use Code0 on your account and it does not yet meet the mandatory activity-log requirement. Add your own changes and verify them in your own VS Code session before submitting. If the recruiter asks about tools used, disclose assistance accurately.

1. Install Code0 from the extension link in the README. Open **this repo only** in VS Code, use fictional records, and keep `.env` and other credentials out of prompts and Git. Follow the extension’s setup flow. Open a Git checkout if Code0 needs to index the repo.
2. Make or investigate three small changes with Code0. These are **suggestions, not completed entries**:
   - Add a Clear filters button. Apply search and a status filter, then verify it resets both.
   - Add a remaining-character count under Notes. Try empty input, the limit, and pasting text.
   - Add an API regression test for a maximum-length company name and one character beyond it. Run `npm test`.
3. Record what really happened for each activity in the README: **Task → Code0 contribution → My independent check → Outcome**. Include cases where you rejected or corrected a suggestion.
4. Run the app and tests yourself, update the demo if your final UI changes, and make sure you can explain every component. Check the public repo contains no `.env`, tokens, personal records, or private assessment email.
5. Reply yourself to the recruiter with the public repository link and any relevant demo link. The recruiter asked for submission as soon as possible, not a guaranteed deadline on December 22.

### Quick walkthrough

Start with the need: “I wanted one place to track applications and follow-ups.” Then create a sample record, edit its status, filter it, and refresh to show persistence. Explain that React calls Express, Express validates input, and Mongoose writes to MongoDB. Point out the local single-user limitation and describe one Code0 suggestion you checked or changed.
