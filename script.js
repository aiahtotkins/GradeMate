// ==========================================
// 1. CONSTANTS, STATE & STORAGE KEYS
// ==========================================
const USERS_KEY = "grademate_users";
const CURRENT_USER_KEY = "grademate_current_user";
const CVSU_GRADES = [1.00, 1.25, 1.50, 1.75, 2.00, 2.25, 2.50, 2.75, 3.00];

let isRegisterMode = true;

// ==========================================
// 2. INTRO, MESSAGES & VIEW HELPERS
// ==========================================
function initIntroSplash() {
  const splash = document.getElementById("introSplash");
  if (!splash) return;

  let dismissed = false;
  const timerId = setTimeout(hideSplash, 10800);

  function hideSplash() {
    if (dismissed) return;
    dismissed = true;
    clearTimeout(timerId);
    splash.classList.add("is-hidden");
    splash.setAttribute("aria-hidden", "true");
  }

  splash.addEventListener("click", hideSplash);
}

function showError(message) {
  const authError = document.getElementById("authError");
  if (authError) {
    authError.textContent = message;
    authError.style.display = "block";
  }
}

function showSuccess(message) {
  const authSuccess = document.getElementById("authSuccess");
  if (authSuccess) {
    authSuccess.textContent = message;
    authSuccess.style.display = "block";
  }
}

function hideMessages() {
  const authError = document.getElementById("authError");
  const authSuccess = document.getElementById("authSuccess");
  if (authError) {
    authError.textContent = "";
    authError.style.display = "none";
  }
  if (authSuccess) {
    authSuccess.textContent = "";
    authSuccess.style.display = "none";
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, "");
}

function updateAuthUI() {
  resetPasswordVisibility("password", "eyeOpen", "eyeClosed", "togglePassword");

  const authTitle = document.getElementById("authTitle");
  const authSubtitle = document.getElementById("authSubtitle");
  const nameGroup = document.getElementById("nameGroup");
  const studentName = document.getElementById("studentName");
  const authSubmitBtn = document.getElementById("authSubmitBtn");
  const toggleText = document.getElementById("toggleText");
  const toggleAuthLink = document.getElementById("toggleAuthLink");
  const forgotRow = document.getElementById("forgotPasswordRow");
  const resetBox = document.getElementById("resetPasswordBox");
  const authForm = document.getElementById("authForm");
  const toggleRow = document.querySelector(".auth-toggle");

  if (resetBox) resetBox.style.display = "none";
  if (authForm) authForm.style.display = "block";
  if (toggleRow) toggleRow.style.display = "block";
  if (forgotRow) forgotRow.style.display = isRegisterMode ? "none" : "block";

  if (isRegisterMode) {
    if (authTitle) authTitle.textContent = "Create CvSU Account";
    if (authSubtitle) authSubtitle.textContent = "Register first using your CvSU email";
    if (nameGroup) nameGroup.style.display = "block";
    if (studentName) studentName.required = true;
    if (authSubmitBtn) authSubmitBtn.textContent = "Register";
    if (toggleText) toggleText.textContent = "Already have an account?";
    if (toggleAuthLink) toggleAuthLink.textContent = "Log in";
  } else {
    if (authTitle) authTitle.textContent = "Log in to GradeMate";
    if (authSubtitle) authSubtitle.textContent = "Enter your registered CvSU email and password";
    if (nameGroup) nameGroup.style.display = "none";
    if (studentName) studentName.required = false;
    if (authSubmitBtn) authSubmitBtn.textContent = "Log in";
    if (toggleText) toggleText.textContent = "Don't have an account?";
    if (toggleAuthLink) toggleAuthLink.textContent = "Register";
  }
}

function toggleAuthMode(event) {
  if (event) event.preventDefault();
  isRegisterMode = !isRegisterMode;
  hideMessages();
  updateAuthUI();
}

function showCalculator(user) {
  const authCard = document.getElementById("authCard");
  const calculatorCard = document.getElementById("calculatorCard");
  const userBar = document.getElementById("userBar");
  const welcomeText = document.getElementById("welcomeText");

  if (authCard) authCard.style.display = "none";
  if (calculatorCard) calculatorCard.style.display = "block";
  if (userBar) userBar.style.display = "flex";

  if (welcomeText) {
    welcomeText.textContent = user && user.name ? `Welcome, ${user.name}!` : "Welcome, Student!";
  }

  setCalcMode("gwa");
}

function logoutUser() {
  localStorage.removeItem(CURRENT_USER_KEY);

  const authForm = document.getElementById("authForm");
  const userBar = document.getElementById("userBar");
  const calculatorCard = document.getElementById("calculatorCard");
  const authCard = document.getElementById("authCard");

  if (authForm) authForm.reset();
  if (userBar) userBar.style.display = "none";
  if (calculatorCard) calculatorCard.style.display = "none";
  if (authCard) authCard.style.display = "block";

  isRegisterMode = false;
  hideMessages();
  updateAuthUI();
}

// ==========================================
// 3. AUTHENTICATION & RESET PASSWORD
// ==========================================
function handleAuthSubmit(event) {
  event.preventDefault();

  const nameInput = document.getElementById("studentName");
  const emailInput = document.getElementById("cvsuEmail");
  const passwordInput = document.getElementById("password");
  const authForm = document.getElementById("authForm");

  const name = nameInput ? nameInput.value.trim() : "";
  const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
  const password = passwordInput ? passwordInput.value : "";

  hideMessages();

  if (!email.endsWith("@cvsu.edu.ph")) {
    showError("Please use a valid @cvsu.edu.ph email address.");
    return;
  }

  const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];

  if (isRegisterMode) {
    const existingUser = users.find((u) => u.email === email);
    if (existingUser) {
      showError("This CvSU email is already registered. Please log in.");
      return;
    }

    users.push({ name, email, password });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    if (authForm) authForm.reset();
    isRegisterMode = false;
    updateAuthUI();
    showSuccess("Registration successful! Now log in to open the calculator.");
  } else {
    const matchedUser = users.find((u) => u.email === email && u.password === password);
    if (!matchedUser) {
      showError("Invalid CvSU email or password.");
      return;
    }

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(matchedUser));
    showCalculator(matchedUser);
  }
}

function toggleResetMode(event) {
  if (event) event.preventDefault();

  const authForm = document.getElementById("authForm");
  const toggleRow = document.querySelector(".auth-toggle");
  const forgotRow = document.getElementById("forgotPasswordRow");
  const resetBox = document.getElementById("resetPasswordBox");

  hideMessages();
  resetPasswordVisibility("resetNewPassword", "resetEyeOpen", "resetEyeClosed", "toggleResetPassword");

  if (authForm) authForm.style.display = "none";
  if (toggleRow) toggleRow.style.display = "none";
  if (forgotRow) forgotRow.style.display = "none";
  if (resetBox) resetBox.style.display = "block";
}

function cancelResetMode(event) {
  if (event) event.preventDefault();

  const authForm = document.getElementById("authForm");
  const toggleRow = document.querySelector(".auth-toggle");
  const forgotRow = document.getElementById("forgotPasswordRow");
  const resetBox = document.getElementById("resetPasswordBox");

  resetPasswordVisibility("resetNewPassword", "resetEyeOpen", "resetEyeClosed", "toggleResetPassword");

  if (resetBox) resetBox.style.display = "none";
  if (authForm) authForm.style.display = "block";
  if (toggleRow) toggleRow.style.display = "block";
  if (forgotRow) forgotRow.style.display = "block";
}

function handleResetPassword() {
  const emailInput = document.getElementById("resetEmail");
  const passInput = document.getElementById("resetNewPassword");

  hideMessages();

  const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
  const newPassword = passInput ? passInput.value : "";

  if (!email || !newPassword) {
    showError("Please enter your CvSU email and a new password.");
    return;
  }

  if (!email.endsWith("@cvsu.edu.ph")) {
    showError("Please use a valid @cvsu.edu.ph email address.");
    return;
  }

  const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  const userIndex = users.findIndex((u) => u.email.toLowerCase() === email);

  if (userIndex === -1) {
    showError("No account found with that CvSU email.");
    return;
  }

  users[userIndex].password = newPassword;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  if (emailInput) emailInput.value = "";
  if (passInput) passInput.value = "";

  cancelResetMode();
  showSuccess("Password updated! You can now log in.");
}

// ==========================================
// 4. PASSWORD VISIBILITY TOGGLES
// ==========================================
function resetPasswordVisibility(inputId, openId, closedId, btnId) {
  const input = document.getElementById(inputId);
  const openIcon = document.getElementById(openId);
  const closedIcon = document.getElementById(closedId);
  const btn = document.getElementById(btnId);

  if (input && openIcon && closedIcon) {
    input.type = "password";
    openIcon.style.display = "none";
    closedIcon.style.display = "block";
    if (btn) btn.setAttribute("aria-label", "Show password");
  }
}

function setupPasswordToggle(inputId, btnId, openId, closedId) {
  const input = document.getElementById(inputId);
  const btn = document.getElementById(btnId);
  const openIcon = document.getElementById(openId);
  const closedIcon = document.getElementById(closedId);

  if (!input || !btn || !openIcon || !closedIcon) return;

  btn.addEventListener("click", () => {
    const isHidden = input.type === "password";
    input.type = isHidden ? "text" : "password";
    openIcon.style.display = isHidden ? "block" : "none";
    closedIcon.style.display = isHidden ? "none" : "block";
    btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  });
}

// ==========================================
// 5. TOTAL GWA CALCULATOR (GWA & QUOTE ONLY)
// ==========================================
function setCalcMode(mode) {
  const isTarget = mode === "target";
  const gwaCalcSection = document.getElementById("gwaCalcSection");
  const targetGwaPanel = document.getElementById("targetGwaPanel");
  const tabGwaCalc = document.getElementById("tabGwaCalc");
  const tabTargetGwa = document.getElementById("tabTargetGwa");

  if (gwaCalcSection) gwaCalcSection.style.display = isTarget ? "none" : "block";
  if (targetGwaPanel) targetGwaPanel.style.display = isTarget ? "block" : "none";

  if (tabGwaCalc) tabGwaCalc.style.opacity = isTarget ? "0.75" : "1";
  if (tabTargetGwa) tabTargetGwa.style.opacity = isTarget ? "1" : "0.75";
}

function getMotivationalQuote(gwa) {
  if (gwa <= 1.90) {
    return "Amazing work! Keep that momentum going!";
  }
  if (gwa <= 3.00) {
    return "Solid progress! Stay consistent and aim even higher next sem.";
  }
  return "Don't get discouraged. Keep pushing!";
}

function addSubject() {
  const subjectList = document.getElementById("subjectList");
  if (!subjectList) return;

  const row = document.createElement("div");
  row.className = "row";
  row.innerHTML = `
    <input type="text" placeholder="Subject Name" required>
    <input type="number" class="grade" placeholder="1.75" min="1.00" max="5.00" step="0.25" required>
    <input type="number" class="weight" placeholder="Units" min="0" step="0.5" value="3" required>
    <button type="button" class="btn-remove" title="Remove subject">×</button>
  `;
  subjectList.appendChild(row);
}

function removeRow(button) {
  const subjectList = document.getElementById("subjectList");
  if (!subjectList) return;

  const rows = subjectList.querySelectorAll(".row");
  if (rows.length > 1) {
    button.parentElement.remove();
  } else {
    alert("You need at least one subject to calculate a grade.");
  }
}

function getSubjectEntries() {
  const rows = document.querySelectorAll("#gradeForm .row");
  const entries = [];

  rows.forEach((row) => {
    const gradeEl = row.querySelector(".grade");
    const weightEl = row.querySelector(".weight");
    if (!gradeEl || !weightEl) return;

    const grade = parseFloat(gradeEl.value);
    const units = parseFloat(weightEl.value);
    if (!isNaN(grade) && !isNaN(units) && units > 0) {
      entries.push({ grade, units });
    }
  });

  return entries;
}

function handleGradeSubmit(e) {
  e.preventDefault();

  const entries = getSubjectEntries();
  let totalWeightedScore = 0;
  let totalWeight = 0;

  entries.forEach(({ grade, units }) => {
    totalWeightedScore += grade * units;
    totalWeight += units;
  });

  const finalGWA = totalWeight > 0 ? totalWeightedScore / totalWeight : 0;
  const resultBox = document.getElementById("resultBox");
  const finalScoreEl = document.getElementById("finalScore");
  const gradeNoteEl = document.getElementById("gradeNote");

  if (finalScoreEl) finalScoreEl.textContent = `GWA: ${finalGWA.toFixed(2)}`;
  if (gradeNoteEl) gradeNoteEl.textContent = getMotivationalQuote(finalGWA);
  if (resultBox) resultBox.style.display = "block";
}

function resetForm() {
  const gradeForm = document.getElementById("gradeForm");
  const resultBox = document.getElementById("resultBox");

  if (gradeForm) gradeForm.reset();
  if (resultBox) resultBox.style.display = "none";
}

// ==========================================
// 6. TARGET GWA PLANNER
// ==========================================
function createTargetRow() {
  const row = document.createElement("div");
  row.className = "row target-row";
  row.innerHTML = `
    <input type="text" class="target-subject" placeholder="Subject Name">
    <select class="target-type" aria-label="Completed subject type">
      <option value="major">Major</option>
      <option value="minor">Minor</option>
    </select>
    <input type="number" class="target-grade" placeholder="1.75" min="1.00" max="5.00" step="0.01">
    <input type="number" class="target-unit" placeholder="3" min="0.5" step="0.5">
    <button type="button" class="remove-row-btn" aria-label="Remove subject">×</button>
  `;
  return row;
}

function createPendingRow() {
  const row = document.createElement("div");
  row.className = "row pending-row";
  row.innerHTML = `
    <input type="text" class="pending-subject" placeholder="Subject Name">
    <select class="pending-type" aria-label="Subject type">
      <option value="major">Major</option>
      <option value="minor">Minor</option>
    </select>
    <input type="number" class="pending-unit" placeholder="3" min="0.5" step="0.5">
    <button type="button" class="remove-row-btn" aria-label="Remove subject">×</button>
  `;
  return row;
}

function snapToCvsuStep(value, direction = "nearest") {
  const clamped = Math.max(1.0, Math.min(3.0, value));
  if (direction === "best") {
    // Best (lowest numeric) CvSU step <= clamped
    return [...CVSU_GRADES].reverse().find((g) => g <= clamped + 1e-9) ?? 1.00;
  }
  if (direction === "lenient") {
    // Most lenient (highest numeric) CvSU step <= clamped
    return [...CVSU_GRADES].reverse().find((g) => g <= clamped + 1e-9) ?? 1.00;
  }
  return CVSU_GRADES.reduce((prev, curr) =>
    Math.abs(curr - clamped) < Math.abs(prev - clamped) ? curr : prev
  );
}

function calculateTargetGwa() {
  const targetInput = document.getElementById("targetGwaInput");
  const resultBox = document.getElementById("targetResultBox");
  if (!targetInput || !resultBox) return;

  const targetGwa = parseFloat(targetInput.value);
  if (isNaN(targetGwa) || targetGwa < 1.0 || targetGwa > 5.0) {
    resultBox.innerHTML = `<p class="target-note">Please enter a valid Target GWA between 1.00 and 5.00.</p>`;
    return;
  }

  const completedItems = [];
  let completedUnits = 0;
  let completedPoints = 0;

  document.querySelectorAll("#targetSubjectList .target-row").forEach((row, idx) => {
    const rawName = row.querySelector(".target-subject")?.value.trim();
    const type = row.querySelector(".target-type")?.value === "minor" ? "minor" : "major";
    const grade = parseFloat(row.querySelector(".target-grade")?.value);
    const unit = parseFloat(row.querySelector(".target-unit")?.value);

    if (!isNaN(grade) && !isNaN(unit) && unit > 0) {
      const name = rawName || `${type === "minor" ? "Minor" : "Major"} Subject ${idx + 1}`;
      completedItems.push({ name, type, unit, grade });
      completedUnits += unit;
      completedPoints += grade * unit;
    }
  });

  const pendingItems = [];
  let pendingUnits = 0;

  document.querySelectorAll("#pendingSubjectList .pending-row").forEach((row, idx) => {
    const rawName = row.querySelector(".pending-subject")?.value.trim();
    const type = row.querySelector(".pending-type")?.value === "minor" ? "minor" : "major";
    const unit = parseFloat(row.querySelector(".pending-unit")?.value);

    if (!isNaN(unit) && unit > 0) {
      const name = rawName || `${type === "minor" ? "Minor" : "Major"} Subject ${idx + 1}`;
      pendingItems.push({
        name,
        type,
        unit,
        highestGrade: 1.00,
        lowestGrade: 1.00
      });
      pendingUnits += unit;
    }
  });

  if (completedItems.length === 0 && pendingItems.length === 0) {
    resultBox.innerHTML = `<p class="target-note">Enter at least one subject with units to see your breakdown.</p>`;
    return;
  }

  const totalUnits = completedUnits + pendingUnits;
  const maxAllowedPoints = targetGwa * totalUnits;

  let unreachableMessage = "";

  if (pendingItems.length > 0) {
    const neededPendingPoints = maxAllowedPoints - completedPoints;
    const exactNeededAvg = neededPendingPoints / pendingUnits;

    if (exactNeededAvg < 1.0) {
      unreachableMessage = `<p class="target-note">Target GWA <strong>${targetGwa.toFixed(2)}</strong> is below 1.00 even with 1.00 in all remaining subjects.</p>`;
      pendingItems.forEach((item) => {
        item.highestGrade = 1.00;
        item.lowestGrade = 1.00;
      });
    } else {
      // 1. Start every pending subject at the strictest CvSU grade that keeps all subjects together within targetGwa
      const baseLowest =
        [...CVSU_GRADES].reverse().find((g) => g <= exactNeededAvg + 1e-9) ?? 1.00;

      pendingItems.forEach((item) => {
        item.highestGrade = 1.00;
        item.lowestGrade = baseLowest;
      });

      let currentTotalPoints =
        completedPoints + pendingItems.reduce((sum, item) => sum + item.lowestGrade * item.unit, 0);

      // 2. Relax grades in +0.25 CvSU steps: Minor subjects get higher ceiling (up to 3.00),
      //    Major subjects stay stricter (cap 2.25), while strictly enforcing currentTotalPoints <= maxAllowedPoints
      const maxCapForType = (type) => (type === "minor" ? 3.00 : 2.25);

      let progressMade = true;
      while (progressMade) {
        progressMade = false;

        // Prioritize minor subjects first, then major subjects
        const orderedIndices = [
          ...pendingItems.map((item, i) => ({ item, i })).filter(({ item }) => item.type === "minor"),
          ...pendingItems.map((item, i) => ({ item, i })).filter(({ item }) => item.type === "major")
        ];

        for (const { item, i } of orderedIndices) {
          const cap = maxCapForType(item.type);
          if (item.lowestGrade + 1e-9 < cap) {
            const nextGrade = +(item.lowestGrade + 0.25).toFixed(2);
            if (nextGrade <= cap + 1e-9) {
              const extraPoints = 0.25 * item.unit;
              if (currentTotalPoints + extraPoints <= maxAllowedPoints + 1e-9) {
                pendingItems[i].lowestGrade = nextGrade;
                currentTotalPoints += extraPoints;
                progressMade = true;
              }
            }
          }
        }
      }
    }
  }

  const allSubjectRowsHtml = [
    ...completedItems.map((item) => {
      const typeLabel = item.type === "minor" ? "Minor" : "Major";
      return `
        <li class="target-subject-item">
          <div class="subj-meta">
            <span class="subj-name">${escapeHtml(item.name)} <span class="subj-type-tag ${item.type}">${typeLabel}</span></span>
            <span class="subj-units">${item.unit} ${item.unit === 1 ? "unit" : "units"} · Available</span>
          </div>
          <span class="subj-grade-badge available">${item.grade.toFixed(2)}</span>
        </li>
      `;
    }),
    ...pendingItems.map((item) => {
      const typeLabel = item.type === "minor" ? "Minor" : "Major";
      const rangeText = `${item.highestGrade.toFixed(2)} - ${item.lowestGrade.toFixed(2)}`;

      return `
        <li class="target-subject-item">
          <div class="subj-meta">
            <span class="subj-name">${escapeHtml(item.name)} <span class="subj-type-tag ${item.type}">${typeLabel}</span></span>
            <span class="subj-units">${item.unit} ${item.unit === 1 ? "unit" : "units"} · To Attain</span>
          </div>
          <span class="subj-grade-badge needed">${rangeText}</span>
        </li>
      `;
    })
  ].join("");

  resultBox.innerHTML = `
    <div class="target-summary-header">Target GWA: <strong>${targetGwa.toFixed(2)}</strong></div>
    ${unreachableMessage}
    <ul class="target-subject-list-output">${allSubjectRowsHtml}</ul>
  `;
}

function clearTargetPlanner() {
  const targetInput = document.getElementById("targetGwaInput");
  const resultBox = document.getElementById("targetResultBox");
  const targetSubjectList = document.getElementById("targetSubjectList");
  const pendingSubjectList = document.getElementById("pendingSubjectList");

  if (targetInput) targetInput.value = "";
  if (resultBox) resultBox.innerHTML = "";

  if (targetSubjectList) {
    targetSubjectList.querySelectorAll(".target-row").forEach((row, idx) => {
      if (idx === 0) {
        row.querySelectorAll("input").forEach((inp) => (inp.value = ""));
        const sel = row.querySelector("select");
        if (sel) sel.selectedIndex = 0;
      } else {
        row.remove();
      }
    });
  }

  if (pendingSubjectList) {
    pendingSubjectList.querySelectorAll(".pending-row").forEach((row, idx) => {
      if (idx === 0) {
        row.querySelectorAll("input").forEach((inp) => (inp.value = ""));
        const sel = row.querySelector("select");
        if (sel) sel.selectedIndex = 0;
      } else {
        row.remove();
      }
    });
  }
}

// ==========================================
// 7. INITIALIZATION & EVENT LISTENERS
// ==========================================
window.addEventListener("DOMContentLoaded", function () {
  initIntroSplash();

  const authForm = document.getElementById("authForm");
  const gradeForm = document.getElementById("gradeForm");
  const userBar = document.getElementById("userBar");
  const toggleAuthLink = document.getElementById("toggleAuthLink");
  const forgotPasswordLink = document.getElementById("forgotPasswordLink");
  const updatePasswordBtn = document.getElementById("updatePasswordBtn");
  const cancelResetLink = document.getElementById("cancelResetLink");
  const tabGwaCalc = document.getElementById("tabGwaCalc");
  const tabTargetGwa = document.getElementById("tabTargetGwa");
  const addSubjectBtn = document.getElementById("addSubjectBtn");
  const resetGwaBtn = document.getElementById("resetGwaBtn");
  const addTargetSubjectBtn = document.getElementById("addTargetSubjectBtn");
  const addPendingSubjectBtn = document.getElementById("addPendingSubjectBtn");
  const calcTargetBtn = document.getElementById("calcTargetBtn");
  const clearTargetBtn = document.getElementById("clearTargetBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const subjectList = document.getElementById("subjectList");
  const targetSubjectList = document.getElementById("targetSubjectList");
  const pendingSubjectList = document.getElementById("pendingSubjectList");

  if (authForm) authForm.addEventListener("submit", handleAuthSubmit);
  if (gradeForm) gradeForm.addEventListener("submit", handleGradeSubmit);
  if (toggleAuthLink) toggleAuthLink.addEventListener("click", toggleAuthMode);
  if (forgotPasswordLink) forgotPasswordLink.addEventListener("click", toggleResetMode);
  if (updatePasswordBtn) updatePasswordBtn.addEventListener("click", handleResetPassword);
  if (cancelResetLink) cancelResetLink.addEventListener("click", cancelResetMode);
  if (tabGwaCalc) tabGwaCalc.addEventListener("click", () => setCalcMode("gwa"));
  if (tabTargetGwa) tabTargetGwa.addEventListener("click", () => setCalcMode("target"));
  if (addSubjectBtn) addSubjectBtn.addEventListener("click", addSubject);
  if (resetGwaBtn) resetGwaBtn.addEventListener("click", resetForm);
  if (logoutBtn) logoutBtn.addEventListener("click", logoutUser);

  if (addTargetSubjectBtn && targetSubjectList) {
    addTargetSubjectBtn.addEventListener("click", () => {
      targetSubjectList.appendChild(createTargetRow());
    });
  }

  if (addPendingSubjectBtn && pendingSubjectList) {
    addPendingSubjectBtn.addEventListener("click", () => {
      pendingSubjectList.appendChild(createPendingRow());
    });
  }

  if (calcTargetBtn) calcTargetBtn.addEventListener("click", calculateTargetGwa);
  if (clearTargetBtn) clearTargetBtn.addEventListener("click", clearTargetPlanner);

  if (subjectList) {
    subjectList.addEventListener("click", (e) => {
      if (e.target.classList.contains("btn-remove")) {
        removeRow(e.target);
      }
    });
  }

  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("remove-row-btn")) {
      const row = e.target.closest(".row");
      const parent = row ? row.parentElement : null;
      if (row && parent && parent.querySelectorAll(".row").length > 1) {
        row.remove();
      }
    }
  });

  setupPasswordToggle("password", "togglePassword", "eyeOpen", "eyeClosed");
  setupPasswordToggle("resetNewPassword", "toggleResetPassword", "resetEyeOpen", "resetEyeClosed");

  const activeUser = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
  if (activeUser) {
    showCalculator(activeUser);
  } else {
    const calculatorCard = document.getElementById("calculatorCard");
    const authCard = document.getElementById("authCard");
    if (userBar) userBar.style.display = "none";
    if (calculatorCard) calculatorCard.style.display = "none";
    if (authCard) authCard.style.display = "block";
    updateAuthUI();
  }
});