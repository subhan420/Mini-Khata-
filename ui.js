// Page interactions and browser storage for Mini Khata.
const STORAGE_KEY = "mini-khata-data-v1";
let storageLoadMessage = "";
let khata = loadKhata();
const customerForm = document.getElementById("customer-form");
const customerList = document.getElementById("customer-list");
const customerCount = document.getElementById("customer-count");
const customerMessage = document.getElementById("customer-message");
const udhaarForm = document.getElementById("udhaar-form");
const paymentForm = document.getElementById("payment-form");
const udhaarMessage = document.getElementById("udhaar-message");
const paymentMessage = document.getElementById("payment-message");
const moneyFormat = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });

function loadKhata() {
  try {
    const savedText = localStorage.getItem(STORAGE_KEY);
    if (savedText === null) return createKhata();

    const savedData = JSON.parse(savedText);
    if (!savedData || !Array.isArray(savedData.customers)) {
      throw new Error("Saved khata data has an invalid shape.");
    }
    return createKhata(savedData);
  } catch (error) {
    storageLoadMessage = "Saved khata data could not be read. The page started with an empty khata.";
    return createKhata();
  }
}

function runAndSave(action) {
  const previousData = khata.getData();
  const result = action();
  if (!result.ok) return result;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(khata.getData()));
    return result;
  } catch (error) {
    khata = createKhata(previousData);
    return { ok: false, error: "This change could not be saved. Check that browser storage is available, then try again." };
  }
}

function formatRupees(amount) {
  return `Rs ${moneyFormat.format(amount)}`;
}

function showCustomerMessage(message, kind) {
  customerMessage.textContent = message;
  customerMessage.dataset.kind = kind;
}

function showTransactionMessage(element, message, kind) {
  element.textContent = message;
  element.dataset.kind = kind;
}

function todayDateValue() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

function updateCustomerChoices() {
  const customers = khata.getData().customers;
  const selects = [udhaarForm.elements.phone, paymentForm.elements.phone];

  for (const select of selects) {
    const previousPhone = select.value;
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = customers.length ? "Choose a customer" : "Add a customer first";
    select.replaceChildren(placeholder);

    for (const customer of customers) {
      const option = document.createElement("option");
      option.value = customer.phone;
      option.textContent = `${customer.name} — ${customer.phone}`;
      select.append(option);
    }

    if (customers.some(customer => customer.phone === previousPhone)) select.value = previousPhone;
  }
}

function renderCustomers() {
  const customers = khata.getData().customers;
  updateCustomerChoices();
  customerCount.textContent = `${customers.length} ${customers.length === 1 ? "customer" : "customers"}`;
  customerList.replaceChildren();

  if (customers.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty";
    emptyMessage.textContent = "No customers yet. Add a customer to start your khata.";
    customerList.append(emptyMessage);
    return;
  }

  for (const customer of customers) {
    const row = document.createElement("article");
    row.className = "customer-row";

    const details = document.createElement("div");
    const name = document.createElement("div");
    name.className = "customer-name";
    name.textContent = customer.name;
    const phone = document.createElement("div");
    phone.className = "customer-phone";
    phone.textContent = customer.phone;
    const limit = document.createElement("div");
    limit.className = "customer-phone";
    limit.textContent = `Limit: ${formatRupees(customer.limit)}`;
    details.append(name, phone, limit);

    const balanceBox = document.createElement("div");
    balanceBox.className = "customer-balance";
    const balanceLabel = document.createElement("span");
    balanceLabel.className = "balance-label";
    balanceLabel.textContent = "Balance";
    const balance = khata.getBalance(customer.phone);
    const balanceValue = document.createElement("span");
    balanceValue.className = "balance-value";
    balanceValue.dataset.zero = String(balance === 0);
    balanceValue.textContent = formatRupees(balance);
    balanceBox.append(balanceLabel, balanceValue);

    row.append(details, balanceBox);
    customerList.append(row);
  }
}

customerForm.addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(customerForm);
  const result = runAndSave(() => khata.addCustomer({
    name: formData.get("name"),
    phone: formData.get("phone"),
    limit: Number(formData.get("limit"))
  }));

  if (!result.ok) {
    showCustomerMessage(result.error, "error");
    return;
  }

  customerForm.reset();
  renderCustomers();
  showCustomerMessage("Customer added.", "success");
});

function connectTransactionForm(form, actionName, messageElement, transactionLabel) {
  form.addEventListener("submit", event => {
    event.preventDefault();
    const formData = new FormData(form);
    const phone = formData.get("phone");
    const amount = Number(formData.get("amount"));
    const date = formData.get("date");

    if (!date) {
      showTransactionMessage(messageElement, "Choose a date for this transaction.", "error");
      return;
    }

    const result = runAndSave(() => khata[actionName](phone, amount, date));
    if (!result.ok) {
      showTransactionMessage(messageElement, result.error, "error");
      return;
    }

    form.reset();
    form.elements.date.value = todayDateValue();
    renderCustomers();
    showTransactionMessage(messageElement, `${transactionLabel} recorded.`, "success");
  });
}

connectTransactionForm(udhaarForm, "addUdhaar", udhaarMessage, "Udhaar");
connectTransactionForm(paymentForm, "addPayment", paymentMessage, "Payment");
udhaarForm.elements.date.value = todayDateValue();
paymentForm.elements.date.value = todayDateValue();

renderCustomers();
if (storageLoadMessage) showCustomerMessage(storageLoadMessage, "error");
