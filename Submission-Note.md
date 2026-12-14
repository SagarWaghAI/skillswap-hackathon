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

- Public Pages link opens without sign-in, shows roll number `2601040098`, and lists all 12 starter offers.
- Search, category and level filters, sorting, and member switching work together.
- A booking deducted 3 credits, created a booking ID, and remained after refresh.
- Booking your own offer was blocked with a clear message.
- A booking that cost more than the available balance was blocked with the balance and cost shown in the booking dialog.
- After one member booked a slot, it no longer appeared as available after switching members.
- A second session starting at the same time as an active session was blocked with an overlap message.
- Trying to publish an offer without a time slot was rejected with a clear form error.
- Cancelling more than two hours before start restored the full 3 credits and released the slot.
- Cancelling a 3-credit booking inside two hours refunded 1 credit, rounded down.
- A new offer was created and appeared for another demo member to book.
- Attempting to complete the booking before its start time was blocked.
- After a session had started, the mentor completed it and received the listed credits in the wallet ledger.
- The learner rated the completed session once; its offer score updated to 5.0 (1), and the rating control disappeared afterward.
- The three-active-booking limit displayed its error in the booking dialog.

The own-offer, insufficient-credit, taken-slot, overlap, empty-slot-offer, booking-limit, cancellation, booking persistence, completion, and rating-average flows were exercised in the browser. Source review also confirms the past-slot, completed-session cancellation, mentor/learner ownership, and one-rating guards.

## Known limitations

- Demo members and sample marketplace ratings are fictional.
- Data is saved in the current browser profile's local storage; it is not shared across browsers or devices.
- This static demo has no sign-in or server-side database.
- Demo offers provide three future slots each, and member data is local to the browser profile used for the demo.

## Live link

https://sagarwaghai.github.io/skillswap-hackathon/
