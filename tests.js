// The 8 given tests. Do not change them. Add your own at the bottom.
function shop() { const k = createKhata(); accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer"); return k; }

test("T1 (R3) Udhaar of 1,500 makes the balance 1,500", () => {
  const k = shop(); accepted(k.addUdhaar("0300-1", 1500, "2026-12-01")); equal(k.getBalance("0300-1"), 1500, "Balance");
});
test("T2 (R3) Payment of 500 makes the balance 1,000", () => {
  const k = shop(); k.addUdhaar("0300-1", 1500, "2026-12-01"); accepted(k.addPayment("0300-1", 500, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T3 (R1) The same phone number twice is refused", () => {
  const k = shop(); refused(k.addCustomer({ name: "Sara", phone: "0300-1", limit: 3000 }), "Second customer");
});
test("T4 (R2) Amounts of 0 and -100 are refused", () => {
  const k = shop(); refused(k.addUdhaar("0300-1", 0, "2026-12-01"), "Amount 0"); refused(k.addUdhaar("0300-1", -100, "2026-12-01"), "Amount -100"); equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T5 (R4) Udhaar exactly up to the limit is accepted", () => {
  const k = shop(); k.addUdhaar("0300-1", 4000, "2026-12-01"); accepted(k.addUdhaar("0300-1", 1000, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T6 (R4, R6) Rs 1 above the limit is refused and the balance stays the same", () => {
  const k = shop(); k.addUdhaar("0300-1", 5000, "2026-12-01"); refused(k.addUdhaar("0300-1", 1, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T7 (R5) A payment bigger than the balance is refused", () => {
  const k = shop(); k.addUdhaar("0300-1", 1000, "2026-12-01"); refused(k.addPayment("0300-1", 1001, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T8 (R3) Two customers have separate balances", () => {
  const k = shop(); accepted(k.addCustomer({ name: "Sara", phone: "0300-2", limit: 3000 })); k.addUdhaar("0300-1", 700, "2026-12-01"); k.addUdhaar("0300-2", 200, "2026-12-01");
  equal(k.getBalance("0300-1"), 700, "Ahmed"); equal(k.getBalance("0300-2"), 200, "Sara");
});

// MY TESTS (write these after the client change)
test("T9 (R1, R6) Phone numbers with letters are refused without changing data", () => {
  const k = createKhata();
  const before = JSON.stringify(k.getData());
  refused(k.addCustomer({ name: "Invalid", phone: "0300-abc", limit: 5000 }), "Phone with letters");
  equal(JSON.stringify(k.getData()), before, "Data after refused customer");
});

test("T10 (R1) Local and international phone styles are accepted", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Local", phone: "0300 1234567", limit: 5000 }), "Local number");
  accepted(k.addCustomer({ name: "International", phone: "+1 (202) 555-0123", limit: 5000 }), "International number");
});

test("T11 (R1) Pakistani local and +92 forms count as the same phone number", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Local", phone: "0300-1234567", limit: 5000 }), "Local number");
  refused(k.addCustomer({ name: "International", phone: "+92 300 123 4567", limit: 5000 }), "Duplicate number in +92 format");
});

test("T12 (R1, R6) Missing customer fields and invalid limits are refused without changes", () => {
  const k = createKhata();
  const before = JSON.stringify(k.getData());
  refused(k.addCustomer({ name: "", phone: "0300-1234567", limit: 5000 }), "Blank name");
  refused(k.addCustomer({ name: "Sara", phone: "   ", limit: 5000 }), "Blank phone");
  refused(k.addCustomer({ name: "Sara", phone: "0300-1234567", limit: 0 }), "Zero limit");
  refused(k.addCustomer({ name: "Sara", phone: "0300-1234567", limit: 500.5 }), "Fractional limit");
  equal(JSON.stringify(k.getData()), before, "Data after refused customers");
});

test("T13 (R2, R6) Fractional transaction amounts are refused without changes", () => {
  const k = shop();
  accepted(k.addUdhaar("0300-1", 100, "2026-12-01"));
  const before = JSON.stringify(k.getData());
  refused(k.addUdhaar("0300-1", 10.5, "2026-12-02"), "Fractional udhaar");
  refused(k.addPayment("0300-1", 1.5, "2026-12-02"), "Fractional payment");
  equal(JSON.stringify(k.getData()), before, "Data after refused amounts");
});

test("T14 (R6) Transactions for an unknown customer are refused without changes", () => {
  const k = shop();
  const before = JSON.stringify(k.getData());
  refused(k.addUdhaar("0300-9", 100, "2026-12-01"), "Udhaar for unknown phone");
  refused(k.addPayment("0300-9", 100, "2026-12-01"), "Payment for unknown phone");
  equal(JSON.stringify(k.getData()), before, "Data after unknown customer attempts");
});

test("T15 (R5) A payment equal to the balance is accepted", () => {
  const k = shop();
  accepted(k.addUdhaar("0300-1", 750, "2026-12-01"));
  accepted(k.addPayment("0300-1", 750, "2026-12-02"));
  equal(k.getBalance("0300-1"), 0, "Balance after full payment");
});

test("T16 (R4–R6) A refused over-limit transaction leaves all data unchanged", () => {
  const k = shop();
  accepted(k.addUdhaar("0300-1", 5000, "2026-12-01"));
  const before = JSON.stringify(k.getData());
  refused(k.addUdhaar("0300-1", 1, "2026-12-02"), "Over-limit udhaar");
  equal(JSON.stringify(k.getData()), before, "Data after refused udhaar");
});
