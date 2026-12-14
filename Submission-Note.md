# SkillSwap — Submission Note

## Completed features

- Responsive skill marketplace with search, category and level filters, sorting, ratings, and open-slot counts.
- Four fictional demo members, each starting with 10 time credits.
- Wallet with a reconciled transaction ledger and CSV export.
- Booking validation for credit balance, slot availability, own offers, three-active-booking limit, and overlapping sessions.
- Session cancellation with a full refund at least two hours before start, or a 50% refund rounded down inside two hours.
- Mentor offer creation, a sorted booking queue, completion after a session starts, and mentor credit earnings on completion.
- One rating per completed session, persistent browser storage, member switching, and reset-demo control.

## AI tools used

ChatGPT (Codex) was used for coding assistance and review.

## Browser self-check

- Public Pages link loads and shows the roll number and all 12 starter offers.
- Search, category and level filters, sorting, and member switching work together.
- A booking deducted 3 credits, created a booking ID, and remained after refresh.
- Cancelling more than two hours before start restored the full 3 credits and released the slot.
- Cancelling a 3-credit booking inside two hours refunded 1 credit, rounded down.
- A new offer was created and appeared for another demo member to book.
- Attempting to complete the booking before its start time was blocked.

## Known limitations

- Demo members and sample marketplace ratings are fictional.
- Data is saved in the current browser profile's local storage; it is not shared across browsers or devices.
- This static demo has no sign-in or server-side database.

## Live link

https://sagarwaghai.github.io/skillswap-hackathon/
