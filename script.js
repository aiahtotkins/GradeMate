// ==========================================
// 1. STATE & STORAGE KEYS
// ==========================================
const USERS_KEY = "grademate_users";
const CURRENT_USER_KEY = "grademate_current_user";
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
// 5. GWA & TARGET GWA CALCULATORS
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

function updateGradeTotals() {
  const summaryBox = document.getElementById("gradeSummaryBox");
  const entries = getSubjectEntries();
  if (!summaryBox) return;

  if (entries.length === 0) {
    summaryBox.innerHTML = "";
    return;
  }

  const totalGrades = entries.reduce((sum, item) => sum + item.grade, 0);
  const simpleAvg = totalGrades / entries.length;
  const totalUnits = entries.reduce((sum, item) => sum + item.units, 0);
  const weightedPoints = entries.reduce((sum, item) => sum + item.grade * item.units, 0);
  const weightedGwa = weightedPoints / totalUnits;

  summaryBox.innerHTML = `
    <strong>Total Grades:</strong> ${totalGrades.toFixed(2)} (${entries.length} subjects)<br>
    <strong>Average Grade:</strong> ${simpleAvg.toFixed(2)} | <strong>Weighted GWA:</strong> ${weightedGwa.toFixed(2)}
  `;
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

  let motivation = "";
  if (finalGWA <= 1.90) {
    motivation = "Amazing work! Keep that momentum going!";
  } else if (finalGWA <= 3.00) {
    motivation = "Solid progress! Stay consistent and aim even higher next sem.";
  } else {
    motivation = "Don't get discouraged. Keep pushing!";
  }

  const resultBox = document.getElementById("resultBox");
  const finalScoreEl = document.getElementById("finalScore");
  const gradeNoteEl = document.getElementById("gradeNote");

  if (finalScoreEl) finalScoreEl.textContent = `GWA: ${finalGWA.toFixed(2)}`;
  if (gradeNoteEl) gradeNoteEl.textContent = motivation;
  if (resultBox) resultBox.style.display = "block";

  updateGradeTotals();
}

function resetForm() {
  const gradeForm = document.getElementById("gradeForm");
  const resultBox = document.getElementById("resultBox");
  const summaryBox = document.getElementById("gradeSummaryBox");

  if (gradeForm) gradeForm.reset();
  if (resultBox) resultBox.style.display = "none";
  if (summaryBox) summaryBox.innerHTML = "";
}

function addTargetSubject() {
  const list = document.getElementById("targetSubjectList");
  if (!list) return;

  const row = document.createElement("div");
  row.className = "row target-row";
  row.innerHTML = `
    <input type="text" class="target-subject" placeholder="Subject Name">
    <input type="number" class="target-grade" placeholder="1.75" min="1.00" max="5.00" step="0.01">
    <input type="number" class="target-unit" placeholder="3" min="0.5" step="0.5" value="3">
    <button type="button" class="btn-remove" title="Remove subject">×</button>
  `;
  list.appendChild(row);
}

function removeTargetRow(button) {
  const list = document.getElementById("targetSubjectList");
  if (!list) return;

  const rows = list.querySelectorAll(".target-row");
  if (rows.length > 1) {
    button.parentElement.remove();
  } else {
    alert("Keep at least one subject row.");
  }
}

function getTargetSubjectEntries() {
  const rows = document.querySelectorAll("#targetSubjectList .target-row");
  const entries = [];

  rows.forEach((row) => {
    const subject = row.querySelector(".target-subject")?.value.trim() || "Subject";
    const grade = parseFloat(row.querySelector(".target-grade")?.value);
    const units = parseFloat(row.querySelector(".target-unit")?.value);

    if (!isNaN(grade) && grade >= 1.0 && grade <= 5.0 && !isNaN(units) && units > 0) {
      entries.push({ subject, grade, units });
    }
  });

  return entries;
}

function handleTargetGwaCalc() {
  const targetGwa = parseFloat(document.getElementById("targetGwaInput").value);
  const totalUnits = parseFloat(document.getElementById("totalTermUnitsInput").value);
  const resultEl = document.getElementById("targetGwaResult");
  const entries = getTargetSubjectEntries();

  if (!resultEl) return;

  if (isNaN(targetGwa) || targetGwa < 1.0 || targetGwa > 5.0) {
    resultEl.innerHTML = `<span class="calc-error">Enter a valid Target GWA (1.00 – 5.00).</span>`;
    return;
  }
  if (isNaN(totalUnits) || totalUnits <= 0) {
    resultEl.innerHTML = `<span class="calc-error">Enter a valid Total Units value.</span>`;
    return;
  }

  const completedUnits = entries.reduce((sum, item) => sum + item.units, 0);
  const earnedWeightedPoints = entries.reduce((sum, item) => sum + item.grade * item.units, 0);
  const currentGwa = completedUnits > 0 ? earnedWeightedPoints / completedUnits : null;
  const remainingUnits = totalUnits - completedUnits;
  const targetWeightedTotal = targetGwa * totalUnits;
  const neededWeightedPoints = targetWeightedTotal - earnedWeightedPoints;

  if (remainingUnits <= 0) {
    const finalGwa = completedUnits > 0 ? earnedWeightedPoints / completedUnits : 0;
    const diffFromTarget = finalGwa - targetGwa;
    resultEl.innerHTML = `
      <strong>Completed Units:</strong> ${completedUnits} / ${totalUnits}<br>
      <strong>Final GWA:</strong> ${finalGwa.toFixed(2)} (Target: ${targetGwa.toFixed(2)})<br>
      <strong>Difference vs. Target:</strong> ${diffFromTarget >= 0 ? "+" : ""}${diffFromTarget.toFixed(2)}
    `;
    return;
  }

  const neededAvgGrade = neededWeightedPoints / remainingUnits;
  const currentVsTargetDiff = currentGwa !== null ? currentGwa - targetGwa : 0;

  let statusNote = "";
  if (neededAvgGrade <= 1.0) {
    const lowestPossibleGwa = (earnedWeightedPoints + remainingUnits * 1.0) / totalUnits;
    statusNote = `<br><span class="calc-success">Even with 1.00 (highest grade) on remaining ${remainingUnits} units, the lowest (best) final GWA possible is ${lowestPossibleGwa.toFixed(2)}.</span>`;
  } else if (neededAvgGrade > 3.0) {
    statusNote = `<br><span class="calc-error">Requires above 3.00 scale value on remaining ${remainingUnits} units to reach ${targetGwa.toFixed(2)}.</span>`;
  } else {
    statusNote = `<br><span class="calc-success">Aim for an average grade of ${neededAvgGrade.toFixed(2)} or better (closer to 1.00) on your remaining ${remainingUnits} units.</span>`;
  }

  resultEl.innerHTML = `
    <strong>Completed Units:</strong> ${completedUnits} / ${totalUnits} (${entries.length} subjects)<br>
    ${currentGwa !== null ? `<strong>Current Weighted GWA:</strong> ${currentGwa.toFixed(2)} (Difference vs. Target: ${currentVsTargetDiff >= 0 ? "+" : ""}${currentVsTargetDiff.toFixed(2)})<br>` : ""}
    <strong>Remaining Units:</strong> ${remainingUnits}<br>
    <strong>Remaining Weighted Points Needed:</strong> ${neededWeightedPoints.toFixed(2)} / ${targetWeightedTotal.toFixed(2)}<br>
    <strong>Needed Grade Average on Remaining Units:</strong> ${neededAvgGrade.toFixed(2)}${statusNote}
  `;
}

function resetTargetGwa() {
  const targetGwaInput = document.getElementById("targetGwaInput");
  const totalTermUnitsInput = document.getElementById("totalTermUnitsInput");
  const targetSubjectList = document.getElementById("targetSubjectList");
  const targetGwaResult = document.getElementById("targetGwaResult");

  if (targetGwaInput) targetGwaInput.value = "";
  if (totalTermUnitsInput) totalTermUnitsInput.value = "";

  if (targetSubjectList) {
    const labels = targetSubjectList.querySelector(".row-labels");
    targetSubjectList.innerHTML = "";
    if (labels) targetSubjectList.appendChild(labels);

    const firstRow = document.createElement("div");
    firstRow.className = "row target-row";
    firstRow.innerHTML = `
      <input type="text" class="target-subject" placeholder="Subject Name">
      <input type="number" class="target-grade" placeholder="1.50" min="1.00" max="5.00" step="0.01">
      <input type="number" class="target-unit" placeholder="3" min="0.5" step="0.5">
      <button type="button" class="btn-remove" title="Remove subject">×</button>
    `;
    targetSubjectList.appendChild(firstRow);
  }

  if (targetGwaResult) targetGwaResult.innerHTML = "";
}

// ==========================================
// 6. INITIALIZATION & EVENT LISTENERS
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
  const calcTargetBtn = document.getElementById("calcTargetBtn");
  const resetTargetBtn = document.getElementById("resetTargetBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const subjectList = document.getElementById("subjectList");
  const targetSubjectList = document.getElementById("targetSubjectList");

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
  if (addTargetSubjectBtn) addTargetSubjectBtn.addEventListener("click", addTargetSubject);
  if (calcTargetBtn) calcTargetBtn.addEventListener("click", handleTargetGwaCalc);
  if (resetTargetBtn) resetTargetBtn.addEventListener("click", resetTargetGwa);
  if (logoutBtn) logoutBtn.addEventListener("click", logoutUser);

  if (subjectList) {
    subjectList.addEventListener("click", (e) => {
      if (e.target.classList.contains("btn-remove")) {
        removeRow(e.target);
      }
    });
  }

  if (targetSubjectList) {
    targetSubjectList.addEventListener("click", (e) => {
      if (e.target.classList.contains("btn-remove")) {
        removeTargetRow(e.target);
      }
    });
  }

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