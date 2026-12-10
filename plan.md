# plan.md: HOW we will build it

## Files
- `index.html`: the page structure and customer/transaction forms; load scripts with regular script tags.
- `logic.js`: khata data and business rules only; it must not read or change the page or browser storage.
- `ui.js`: handle form actions, display customers, balances, and clear success/error messages, and save/load data with `localStorage`.
- `tests.html`: the provided page for running the logic tests.
- `tests.js`: the provided T1–T8 tests plus any additional tests written after a client-approved rule change. Do not alter T1–T8.
- `test-tool.js`: provided test helpers; do not change it.

## Data
- `createKhata(savedData)` manages an object shaped like `{ customers: [...] }`.
- Each customer contains `name`, `phone`, `limit`, and `transactions`. Keep the user's phone formatting for display; compare phone identities after removing spaces, hyphens, and parentheses, treating a leading `00` like `+`, and treating an 11-digit Pakistani local number as its equivalent `+92` number.
- Each transaction contains `type` (`"udhaar"` or `"payment"`), `amount`, and `date` (a date string such as `"2026-12-09"`).
- `getData()` returns the complete data object in this shape so `ui.js` can serialize it to `localStorage` and pass it back into `createKhata` when the page loads.
- This shape is a proposed implementation detail for the project owner to review; the client brief does not prescribe a storage format.

## Functions
- `createKhata(savedData)`: initialize from saved data when supplied, otherwise start empty; return the public khata functions.
- `addCustomer({ name, phone, limit })`: validate required fields, local/international phone syntax (5–15 digits, optional leading `+`, optional spaces/hyphens/parentheses), positive whole-rupee limit, and unique phone identity including equivalent Pakistani local and `+92` forms (R1); refuse without changing data and return a clear error on failure (R6).
- `addUdhaar(phone, amount, date)`: validate the customer and positive whole-rupee amount (R2), calculate the resulting balance (R3), enforce the limit (R4), and refuse without changing data with a clear error when invalid (R6).
- `addPayment(phone, amount, date)`: validate the customer and positive whole-rupee amount (R2), calculate the balance (R3), enforce the payment ceiling (R5), and refuse without changing data with a clear error when invalid (R6).
- `getBalance(phone)`: return that customer's balance from their own transactions (R3).
- `getData()`: return the data needed to save and restore the khata (R7).
- `ui.js`: call the logic functions, render all customers and balances (R3), show clear refusal messages (R6), and persist successful changes (R7).

## How we will test
- Run the supplied T1–T8 in `tests.html` against `logic.js`; preserve those tests and `test-tool.js`.
- Add focused tests for missing/blank customer fields, invalid limits and fractional amounts, unknown phone numbers, full payment, and unchanged data after refusals.
- Manually check that the page shows customers and balances, explains refused actions, and restores saved data after refresh (R6–R7).
- Do not add libraries or a build step; use plain HTML, CSS, and JavaScript.
