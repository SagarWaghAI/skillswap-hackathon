# SkillSwap

SkillSwap is a peer-to-peer skill exchange for students. Share a skill, learn from another student, and use time credits instead of money.

## Live demo

https://sagarwaghai.github.io/skillswap-hackathon/

## Run locally

Open `index.html` in a current browser, or open this folder in VS Code and start Live Server. No build step or package install is needed. Demo changes are saved in that browser's local storage.

## Demo members

Use the member menu in the top-right to switch between Asha Mehta, Rohan Shah, Mira Kapoor, and Dev Nair. Each starts with 10 credits. Use **Reset demo** to restore the sample offers and starting balances.

## Features

- Marketplace with 12 fictional offers, search, category and level filters, sorting, ratings, and open-slot counts.
- Wallet balances calculated from the transaction ledger, with booking, refund, and earning entries plus CSV export.
- Booking checks for credit balance, available future slots, own offers, three active bookings, and overlapping sessions.
- Booking IDs, learner session tracking, cancellation refunds (full at least two hours before start; 50% rounded down inside two hours), slot release, and one rating per completed session.
- Mentor offer creation, a start-time-sorted booking queue, completion after a session starts, and credit transfer to the mentor on completion.
- Local persistence, member switching, responsive layout, and a reset-demo control.

## Credits and data

Every member starts with 10 credits. A booking deducts the offer's listed cost immediately. The mentor receives those credits after marking the session completed. The app uses fictional demo members and sample ratings. There is no login or shared server database; saved changes stay in the current browser profile.

## Self-check and known limits

Booking validation and wallet changes use one state model. Cancellations follow the session start time, record the refund amount, and release the slot. Ratings are combined with existing sample ratings. Clearing browser site data resets the local demo. This static demo does not share data across browsers or devices.

## AI tools used

ChatGPT (Codex) was used for coding assistance and code review.

See [Submission-Note.md](Submission-Note.md) for the hackathon checklist and browser self-check.
