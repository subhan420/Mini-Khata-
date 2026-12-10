# spec.md: WHAT we are building

## Goal
Help a small shop owner in Karachi replace a paper khata with a simple page that records customer udhaar and payments and shows the amount each customer still owes.

## Features
- Add a customer with a name, phone number, and udhaar limit.
- Record udhaar for a customer with an amount and date.
- Record a payment for a customer with an amount and date.
- Show every customer and their current balance.
- Keep the saved khata available after the page is refreshed.

## Rules
- R1: A customer must have a name, phone number, and udhaar limit. The limit is a whole number of rupees greater than 0. Accept local or international phone-number styles with 5–15 digits, an optional leading `+`, and optional spaces, hyphens, or parentheses. Reject letters and other characters. Phone numbers must be unique across customers even when only their display formatting differs; treat an 11-digit Pakistani local number and its `+92` form as the same number. Keep the entered formatting for display.
- R2: Udhaar and payment amounts must be whole numbers of rupees greater than 0.
- R3: A customer's balance is the sum of that customer's udhaar minus the sum of that customer's payments. Customers' balances are independent.
- R4: Accept new udhaar only when the resulting balance is at or below that customer's limit. Reaching the limit exactly is allowed.
- R5: A payment must not exceed the customer's current balance.
- R6: A refused action must leave the khata unchanged and show a clear message explaining the problem.
- R7: Customer and transaction data must remain available after refreshing the page.

## Edge cases
- Reject a customer with a missing or blank name or phone number, a phone number with letters/unsupported characters or fewer than 5 or more than 15 digits, an invalid limit, or a phone number already in use (including different separators or equivalent Pakistani local and `+92` formats).
- Reject a non-whole, zero, or negative udhaar or payment amount.
- Reject an udhaar or payment for a phone number that is not in the khata.
- Reject udhaar that would put the balance above the limit; do not record any part of the refused transaction.
- Reject payment greater than the current balance; do not record any part of the refused transaction.
- A payment equal to the current balance is allowed and leaves a zero balance.
- A valid action for one customer must not change another customer's balance.
- If saved data is absent or cannot be read, the page should start with an empty khata and give a clear message if data could not be recovered.

## Not included
- Login or user accounts.
- Online payments.
- SMS messages.

## Change log
- Version 1: first version based on client-brief.md.
