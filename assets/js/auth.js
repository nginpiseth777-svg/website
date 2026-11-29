const accountStorageKey = "smartshop-demo-accounts-v1";
const sessionStorageKey = "smartshop-demo-session";
const passwordIterations = 120000;

const form = document.querySelector("#auth-form");
const usernameInput = document.querySelector("#username");
const passwordInput = document.querySelector("#password");
const confirmField = document.querySelector("#confirm-field");
const confirmInput = document.querySelector("#confirm-password");
const title = document.querySelector("#login-title");
const eyebrow = document.querySelector("#auth-eyebrow");
const intro = document.querySelector("#auth-intro");
const submitButton = document.querySelector("#auth-submit");
const submitLabel = document.querySelector("#auth-submit-label");
const statusMessage = document.querySelector("#auth-status");
const homeLink = document.querySelector("#auth-home");
const switchPrompt = document.querySelector("#auth-switch-prompt");
const switchLink = document.querySelector("#auth-switch");

let isRegisterMode = false;

class AuthFlowError extends Error {}

function setStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = type ? `auth-status is-${type}` : "auth-status";
}

function setMode(registerMode) {
  isRegisterMode = registerMode;
  title.textContent = registerMode ? "បង្កើតគណនីថ្មី" : "ចូលគណនីរបស់អ្នក";
  eyebrow.textContent = registerMode ? "ចាប់ផ្តើមជាមួយ SmartShop" : "សូមស្វាគមន៍មកវិញ";
  intro.textContent = registerMode
    ? "បង្កើតគណនីសាកល្បង ដើម្បីប្រើនៅលើ browser នេះ។"
    : "បញ្ចូលព័ត៌មានរបស់អ្នក ដើម្បីបន្តការទិញទំនិញ។";
  submitLabel.textContent = registerMode ? "បង្កើតគណនី" : "ចូលគណនី";
  switchPrompt.textContent = registerMode ? "មានគណនីរួចហើយ?" : "មិនទាន់មានគណនី?";
  switchLink.textContent = registerMode ? "ចូលគណនី" : "ចុះឈ្មោះឥឡូវនេះ";
  switchLink.href = registerMode ? "#login" : "#register";
  confirmField.hidden = !registerMode;
  confirmInput.required = registerMode;
  passwordInput.minLength = registerMode ? 8 : 0;
  confirmInput.value = "";
  setStatus("", "");
  homeLink.hidden = true;
}

function readAccounts() {
  const savedAccounts = localStorage.getItem(accountStorageKey);
  if (!savedAccounts) {
    return [];
  }

  let accounts;
  try {
    accounts = JSON.parse(savedAccounts);
  } catch {
    throw new AuthFlowError("ទិន្នន័យគណនីសាកល្បងខូច។ សូមសម្អាតទិន្នន័យគេហទំព័រ ហើយសាកល្បងម្ដងទៀត។");
  }

  if (!Array.isArray(accounts)) {
    throw new AuthFlowError("ទិន្នន័យគណនីសាកល្បងមិនត្រឹមត្រូវ។");
  }

  return accounts;
}

function toHex(bytes) {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function fromHex(value) {
  if (typeof value !== "string" || !/^(?:[0-9a-f]{2})+$/i.test(value)) {
    throw new AuthFlowError("ទិន្នន័យគណនីសាកល្បងមិនត្រឹមត្រូវ។");
  }
  return Uint8Array.from(value.match(/.{2}/g), (byte) => Number.parseInt(byte, 16));
}

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const hash = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: passwordIterations,
      hash: "SHA-256",
    },
    key,
    256
  );
  return toHex(hash);
}

function beginDemoSession(username) {
  sessionStorage.setItem(
    sessionStorageKey,
    JSON.stringify({ username, signedInAt: Date.now() })
  );
  homeLink.hidden = false;
  setStatus("បានចូលគណនីដោយជោគជ័យ។ កំពុងបញ្ជូនទៅទំព័រដើម…", "success");
  setTimeout(function () { window.location.href = "index.html"; }, 900);
}

switchLink.addEventListener("click", (event) => {
  event.preventDefault();
  setMode(!isRegisterMode);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setStatus("", "");
  homeLink.hidden = true;

  if (!window.crypto || !window.crypto.subtle) {
    setStatus("Browser នេះមិនគាំទ្រការចូលគណនីសាកល្បងទេ។ សូមប្រើ browser ទំនើប។", "error");
    return;
  }

  const username = usernameInput.value.trim();
  const normalizedUsername = username.toLowerCase();
  const password = passwordInput.value;

  submitButton.disabled = true;
  submitLabel.textContent = "កំពុងដំណើរការ...";

  try {
    const accounts = readAccounts();

    if (isRegisterMode) {
      if (password !== confirmInput.value) {
        throw new AuthFlowError("ពាក្យសម្ងាត់ដែលបានបញ្ជាក់មិនដូចគ្នាទេ។");
      }

      if (accounts.some((account) => account.username === normalizedUsername)) {
        throw new AuthFlowError("ឈ្មោះអ្នកប្រើប្រាស់នេះមានរួចហើយ។");
      }

      const salt = crypto.getRandomValues(new Uint8Array(16));
      accounts.push({
        username: normalizedUsername,
        salt: toHex(salt),
        passwordHash: await hashPassword(password, salt),
      });
      localStorage.setItem(accountStorageKey, JSON.stringify(accounts));
      beginDemoSession(normalizedUsername);
      return;
    }

    const account = accounts.find((savedAccount) => savedAccount.username === normalizedUsername);
    if (!account) {
      throw new AuthFlowError("ឈ្មោះអ្នកប្រើប្រាស់ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។");
    }

    const passwordHash = await hashPassword(password, fromHex(account.salt));
    if (passwordHash !== account.passwordHash) {
      throw new AuthFlowError("ឈ្មោះអ្នកប្រើប្រាស់ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។");
    }

    beginDemoSession(normalizedUsername);
  } catch (error) {
    if (error instanceof AuthFlowError) {
      setStatus(error.message, "error");
    } else {
      console.error("SmartShop demo authentication failed:", error);
      setStatus("មិនអាចដំណើរការបានទេ។ សូមព្យាយាមម្ដងទៀត។", "error");
    }
  } finally {
    submitButton.disabled = false;
    submitLabel.textContent = isRegisterMode ? "បង្កើតគណនី" : "ចូលគណនី";
  }
});
