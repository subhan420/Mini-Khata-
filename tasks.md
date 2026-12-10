# tasks.md: small steps in order

Complete one task at a time and stop so the project owner can review it before starting the next.

- [x] Task 1 (R1–R7): Complete and review `spec.md`, including the edge cases and out-of-scope list. Check: every client rule R1–R7 is stated with the same meaning as `client-brief.md`, and unresolved choices are identified for the owner.
- [x] Task 2 (R1–R7): Complete and review `plan.md`, including file roles, data shape, function responsibilities, and test approach. Check: it follows `AGENTS.md`, uses the required function names, and keeps `logic.js` independent of UI and storage.
- [x] Task 3 (R1–R7): Implement and test the khata rules in `logic.js`. Check: the supplied T1–T8 pass and refusals return `{ ok: false, error: "clear message" }` without changing data.
- [x] Task 4 (R1, R3, R6–R7): Build the page structure and customer list in `index.html` and `ui.js`. Check: the page can add valid customers, show each balance, and display clear validation errors. Accept local/international phone styles and reject letters/invalid phone input.
- [x] Task 5 (R2–R6): Add udhaar and payment forms and connect them to the khata logic. Check: valid transactions update the correct customer and refused transactions show an error without changing balances.
- [x] Task 6 (R7): Save and restore khata data with `localStorage`. Check: customer details, transactions, and balances remain after refreshing the page.
- [x] Task 7 (R1–R7): Add appropriate tests after the client-approved rules and review the finished page. Check: T1–T8 remain unchanged, added tests cover agreed edge cases, and all included features work.
    
