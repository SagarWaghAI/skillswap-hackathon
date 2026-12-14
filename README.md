# SkillSwap

SkillSwap is a responsive peer skill exchange prototype. Students teach what they know, learn what they need, and use time credits instead of money.

## Run locally

Open `index.html` in a current browser. No build step or package install is needed. Demo data and changes are saved in that browser's local storage.

## Demo members

Use the member menu in the top-right to switch between Asha Mehta, Rohan Shah, Mira Kapoor, and Dev Nair. Each member starts with 10 credits. Reset demo restores the initial offers and starting balances.

## Included

- 12 sample offers across six categories, with search, category and level filters, four sorting modes, ratings, and availability.
- Wallet balances derived from the transaction ledger, booking/refund/earning entries, and CSV export.
- Slot booking with credit, time, availability, three-booking, overlap, and own-offer validation.
- Booking IDs, session status, cancellation refunds (full at least two hours before start; half rounded down inside two hours), slot release, and one rating per completed session.
- Mentor offer creation, sorted booking queue, completion after the session starts, and credit earnings on completion.
- Local persistence, demo-member switching, responsive layouts, and a reset-demo control.

## Data and hosting

This is a front-end demo and uses browser local storage. It has no authentication or shared server database, so changes are local to the browser profile. Source repository: https://github.com/SagarWaghAI/skillswap-hackathon. The app is a static site and can be hosted with GitHub Pages. Live deployment link will be added after Pages is enabled and verified.

## Self-check notes

Booking validation and wallet changes share one state model. Cancellations use the session's actual start time, log the refund amount (including a zero-credit refund), and reopen the slot. Only the offer mentor can complete a session after its start time. Ratings are accepted once per completed booking and are combined with existing offer ratings. Browser storage is the persistence boundary, so clearing site data resets the local demo.

See [Submission-Note.md](Submission-Note.md) for the feature checklist, AI tools used, and known limitations.
