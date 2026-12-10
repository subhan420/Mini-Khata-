// Khata rules only. This file does not read or update the page or browser storage.
function createKhata(savedData) {
  const data = normalizeData(savedData);

  function findCustomer(phone) {
    const normalizedPhone = phoneIdentity(phone);
    return data.customers.find(customer => phoneIdentity(customer.phone) === normalizedPhone);
  }

  function getBalance(phone) {
    const customer = findCustomer(phone);
    if (!customer) return 0;

    return customer.transactions.reduce((balance, transaction) => {
      return balance + (transaction.type === "udhaar" ? transaction.amount : -transaction.amount);
    }, 0);
  }

  function addCustomer(input = {}) {
    const { name, phone, limit } = input || {};
    const cleanName = cleanText(name);
    const cleanPhone = cleanText(phone);

    if (!cleanName) return errorResult("Enter the customer's name.");
    if (!cleanPhone) return errorResult("Enter the customer's phone number.");
    if (!isValidPhone(cleanPhone)) {
      return errorResult("Enter a phone number with 5 to 15 digits. A leading +, spaces, hyphens, and parentheses are allowed.");
    }
    if (!isPositiveWholeRupee(limit)) return errorResult("The udhaar limit must be a whole number of rupees above 0.");
    if (findCustomer(cleanPhone)) return errorResult("A customer with this phone number already exists.");

    data.customers.push({ name: cleanName, phone: cleanPhone, limit, transactions: [] });
    return okResult();
  }

  function addUdhaar(phone, amount, date) {
    const customer = findCustomer(phone);
    if (!customer) return errorResult("No customer was found with this phone number.");
    if (!isPositiveWholeRupee(amount)) return errorResult("Udhaar must be a whole number of rupees above 0.");
    if (getBalance(customer.phone) + amount > customer.limit) {
      return errorResult("This udhaar would take the balance above the customer's limit.");
    }

    customer.transactions.push({ type: "udhaar", amount, date });
    return okResult();
  }

  function addPayment(phone, amount, date) {
    const customer = findCustomer(phone);
    if (!customer) return errorResult("No customer was found with this phone number.");
    if (!isPositiveWholeRupee(amount)) return errorResult("Payment must be a whole number of rupees above 0.");
    if (amount > getBalance(customer.phone)) return errorResult("Payment cannot be more than the current balance.");

    customer.transactions.push({ type: "payment", amount, date });
    return okResult();
  }

  function getData() {
    return copyData(data);
  }

  return { addCustomer, addUdhaar, addPayment, getBalance, getData };
}

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isPositiveWholeRupee(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function isValidPhone(phone) {
  if (typeof phone !== "string") return false;
  const value = phone.trim();
  if (!/^\+?[0-9][0-9\s().-]*$/.test(value)) return false;

  const openParentheses = (value.match(/\(/g) || []).length;
  const closeParentheses = (value.match(/\)/g) || []).length;
  if (openParentheses !== closeParentheses || openParentheses > 1) return false;
  if (value.includes("(") && value.indexOf("(") > value.indexOf(")")) return false;

  const digitCount = value.replace(/\D/g, "").length;
  return digitCount >= 5 && digitCount <= 15;
}

function phoneIdentity(phone) {
  let compact = cleanText(phone).replace(/[\s().-]/g, "");
  if (compact.startsWith("00")) compact = `+${compact.slice(2)}`;

  let digits = compact.replace(/^\+/, "");
  // Treat Pakistan's 11-digit local format as equivalent to its +92 form.
  if (digits.length === 11 && digits.startsWith("0")) digits = `92${digits.slice(1)}`;
  return digits;
}

function okResult() {
  return { ok: true };
}

function errorResult(message) {
  return { ok: false, error: message };
}

function normalizeData(savedData) {
  const customers = savedData && Array.isArray(savedData.customers) ? savedData.customers : [];
  const normalizedCustomers = [];
  const seenPhones = new Set();

  for (const savedCustomer of customers) {
    if (!savedCustomer || typeof savedCustomer !== "object") continue;
    const customer = {
      name: cleanText(savedCustomer.name),
      phone: cleanText(savedCustomer.phone),
      limit: savedCustomer.limit,
      transactions: Array.isArray(savedCustomer.transactions)
        ? savedCustomer.transactions
            .filter(transaction => transaction &&
              (transaction.type === "udhaar" || transaction.type === "payment") &&
              isPositiveWholeRupee(transaction.amount))
            .map(transaction => ({
              type: transaction.type,
              amount: transaction.amount,
              date: transaction.date
            }))
        : []
    };
    const identity = phoneIdentity(customer.phone);
    if (!customer.name || !isValidPhone(customer.phone) || !isPositiveWholeRupee(customer.limit) || seenPhones.has(identity)) continue;
    seenPhones.add(identity);
    normalizedCustomers.push(customer);
  }

  return { customers: normalizedCustomers };
}

function copyData(data) {
  return {
    customers: data.customers.map(customer => ({
      name: customer.name,
      phone: customer.phone,
      limit: customer.limit,
      transactions: customer.transactions.map(transaction => ({
        type: transaction.type,
        amount: transaction.amount,
        date: transaction.date
      }))
    }))
  };
}
