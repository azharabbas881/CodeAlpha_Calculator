const display = document.getElementById("current-operand");
const prevDisplay = document.getElementById("previous-operand");
const themeToggle = document.getElementById("theme-toggle");
const themeLabel = document.getElementById("theme-label");
const screenIcon = document.getElementById("screen-icon");

// Calculator state
let current = "0";
let previous = "";
let operator = null;
let resetNext = false;

// Icons for dark/light switch
const moonIcon =
  '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
const sunIcon = `
  <circle cx="12" cy="12" r="5"></circle>
  <line x1="12" y1="1" x2="12" y2="3"></line>
  <line x1="12" y1="21" x2="12" y2="23"></line>
  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
  <line x1="1" y1="12" x2="3" y2="12"></line>
  <line x1="21" y1="12" x2="23" y2="12"></line>
  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
`;

// Format numbers with commas while keeping decimals intact
function formatNumber(num) {
  if (num === "Error") return "Error";
  const [intPart, decPart] = num.split(".");
  const formattedInt = intPart ? Number(intPart).toLocaleString("en-US") : "";
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

// Refresh what's shown on screen
function updateScreen() {
  const symbols = { "+": "+", "-": "−", "*": "×", "/": "/" };
  display.textContent = formatNumber(current);
  prevDisplay.textContent = operator
    ? `${formatNumber(previous)} ${symbols[operator]}`
    : "";
}

// Handle number & decimal presses
function inputDigit(digit) {
  if (resetNext) {
    current = digit === "." ? "0." : digit;
    resetNext = false;
    return;
  }

  if (digit === "." && current.includes(".")) return;
  if (current.length >= 12) return;

  current = current === "0" && digit !== "." ? digit : current + digit;
}

// Handle +, -, *, /
function setOperator(op) {
  if (operator && !resetNext) {
    calculate();
  }
  previous = current;
  operator = op;
  resetNext = true;
}

// Run the math
function calculate() {
  const a = parseFloat(previous);
  const b = parseFloat(current);
  if (isNaN(a) || isNaN(b)) return;

  let result;
  if (operator === "+") result = a + b;
  if (operator === "-") result = a - b;
  if (operator === "*") result = a * b;
  if (operator === "/") {
    if (b === 0) {
      current = "Error";
      previous = "";
      operator = null;
      resetNext = true;
      return;
    }
    result = a / b;
  }

  // Avoid ugly JS floating point decimals like 0.30000000000000004
  current = String(Math.round(result * 1e10) / 1e10);
  previous = "";
  operator = null;
  resetNext = true;
}

function clearAll() {
  current = "0";
  previous = "";
  operator = null;
  resetNext = false;
}

function backspace() {
  if (resetNext || current === "Error") return;
  current = current.length > 1 ? current.slice(0, -1) : "0";
}

// Dark / Light mode switch
function toggleTheme() {
  const isLight = document.body.classList.toggle("light-mode");
  themeToggle.setAttribute("aria-checked", !isLight);

  if (isLight) {
    screenIcon.innerHTML = sunIcon;
    screenIcon.style.stroke = "var(--text-primary)";
    screenIcon.style.strokeWidth = "2";
    screenIcon.style.strokeLinecap = "round";
    themeLabel.innerHTML = `Day mode <svg viewBox="0 0 24 24" style="stroke: currentColor; stroke-width: 2; stroke-linecap: round;">${sunIcon}</svg>`;
  } else {
    screenIcon.innerHTML = moonIcon;
    screenIcon.style.stroke = "none";
    themeLabel.innerHTML = `Night mode <svg viewBox="0 0 24 24">${moonIcon}</svg>`;
  }
}

// Click events
themeToggle.addEventListener("click", toggleTheme);

document.querySelectorAll("[data-number]").forEach((btn) => {
  btn.addEventListener("click", () => {
    inputDigit(btn.dataset.number);
    updateScreen();
  });
});

document.querySelectorAll("[data-operator]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setOperator(btn.dataset.operator);
    updateScreen();
  });
});

document
  .querySelector('[data-action="equals"]')
  .addEventListener("click", () => {
    calculate();
    updateScreen();
  });

document
  .querySelector('[data-action="clear"]')
  .addEventListener("click", () => {
    clearAll();
    updateScreen();
  });

document
  .querySelector('[data-action="delete"]')
  .addEventListener("click", () => {
    backspace();
    updateScreen();
  });

// Keyboard support
window.addEventListener("keydown", (e) => {
  let activeBtn = null;

  if ((e.key >= "0" && e.key <= "9") || e.key === ".") {
    inputDigit(e.key);
    activeBtn = document.querySelector(`[data-number="${e.key}"]`);
  } else if (["+", "-", "*", "/"].includes(e.key)) {
    e.preventDefault();
    setOperator(e.key);
    activeBtn = document.querySelector(`[data-operator="${e.key}"]`);
  } else if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    calculate();
    activeBtn = document.querySelector('[data-action="equals"]');
  } else if (e.key === "Backspace") {
    backspace();
  } else if (e.key === "Escape") {
    clearAll();
  }

  updateScreen();

  if (activeBtn) {
    activeBtn.classList.add("pressed");
    setTimeout(() => activeBtn.classList.remove("pressed"), 120);
  }
});
