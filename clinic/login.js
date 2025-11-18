// ---------------------------
// APROVECHADO/GENERATED STUDENT ACCOUNTS & PASSWORD
// ---------------------------

const PASSWORD = "UDM_Clinic025";
// Regex para i-validate ang format na XX-XX-XXX (X must be a digit 0-9)
const STUDENT_ID_REGEX = /^\d{2}-\d{2}-\d{3}$/; 

// Ang function na ito ay gumagawa ng array ng lahat ng Student ID sa loob ng isang partikular na saklaw (range).
// Ito ay ginagamit para i-simulate ang isang malaking listahan ng approved IDs nang walang database.
// WARNING: Huwag gawing masyadong malaki ang range (e.g., maxSequence = 999 at maraming taon) dahil lalaki ang file size!
function generateAllowedStudentIDs(startYear, endYear, maxSequence) {
    const ids = [];
    const departmentCode = '22'; // Ang '22' ay ginagamit base sa iyong sample ID (24-22-306)

    // Loop sa mga posibleng taon (e.g., 21, 22, 23, 24...)
    for (let year = startYear; year <= endYear; year++) {
        // I-format ang taon sa dalawang digit (e.g., 21, 22)
        const yearStr = year.toString().padStart(2, '0'); 

        // Loop sa sequence number (001 hanggang maxSequence)
        // Karaniwan, ang Student IDs ay nagsisimula sa 001, hindi 000.
        for (let seq = 1; seq <= maxSequence; seq++) { 
            const sequenceStr = seq.toString().padStart(3, '0'); // E.g., 001, 002...

            // Ang format: YY-22-XXX
            const studentId = `${yearStr}-${departmentCode}-${sequenceStr}`;
            ids.push(studentId);
        }
    }
    return ids;
}

// ----------------------------------------------------
// TUKUYIN ANG SAKLAW NG STUDENT IDs NA I-A-ALLOW:
// - startYear: 21 (para sa 21-22-XXX)
// - endYear: 26 (para isama ang taong 2026/26-22-XXX)
// - maxSequence: 600 (Ang inaasahang pinakamataas na sequential number ng estudyante bawat taon)
// 
// Resulta: Mag-ge-generate ito ng 6 na taon * 600 IDs = 3,600 IDs. Mas mabilis ito.
// ----------------------------------------------------
const allowedStudentsForPassword = generateAllowedStudentIDs(21, 26, 600);


// ---------------------------
// GLOBAL MODAL UTILITIES (Pop-up Box)
// ---------------------------

const statusModal = document.getElementById('statusModal');
const modalMessage = document.getElementById('modalMessage');
const closeBtn = document.querySelector('.close-btn');

function showStatusModal(message) {
    modalMessage.textContent = message;
    if (statusModal) statusModal.style.display = 'flex'; 
}

function hideStatusModal() {
    if (statusModal) statusModal.style.display = 'none';
}

if (closeBtn) {
    closeBtn.onclick = hideStatusModal;
}

window.onclick = function(event) {
    if (event.target == statusModal) {
        hideStatusModal();
    }
}

// ---------------------------
// C. INPUT MASK LOGIC (Para sa Student ID field)
// ---------------------------

function applyInputMask(inputElement) {
    // Ang mask format: YY-YY-XXX. Total raw digits: 7. Total characters: 9 (with dashes).
    const maxDigits = 7; 

    inputElement.addEventListener('input', (e) => {
        // 1. Tanggalin ang lahat maliban sa digits
        let rawDigits = e.target.value.replace(/[^0-9]/g, ''); 
        
        // 2. Limitahan sa maximum na 7 digits
        rawDigits = rawDigits.substring(0, maxDigits);

        let maskedValue = '';

        // 3. I-apply ang mask (00-00-000)
        for (let i = 0; i < rawDigits.length; i++) {
            
            maskedValue += rawDigits[i];

            // Pagkatapos ng 2nd digit (i=1), maglagay ng dash
            // Kailangan may raw digit pa na susunod (rawDigits.length > 2)
            if (i === 1 && rawDigits.length > 2) {
                maskedValue += '-';
            }
            
            // Pagkatapos ng 4th digit (i=3), maglagay ng dash
            // Kailangan may raw digit pa na susunod (rawDigits.length > 4)
            if (i === 3 && rawDigits.length > 4) {
                maskedValue += '-';
            }
        }
        
        e.target.value = maskedValue;
    });
}

// ---------------------------
// A. LOGIN PAGE LOGIC (Kapag nasa login.html)
// ---------------------------
function initializeLoginPage() {
    const loginBtn = document.getElementById("loginBtn");
    const studentIdInput = document.getElementById("studentId");
    
    if (!loginBtn) return; 

    // ✅ Apply Input Mask sa Student ID Field
    applyInputMask(studentIdInput); 

    const passwordInput = document.getElementById("password");
    const errorMsg = document.getElementById("errorMessage");

    function displayError(message) {
        errorMsg.textContent = message;
        errorMsg.style.display = "block";
    }

    function clearErrors() {
        errorMsg.style.display = "none";
        // Tanggalin ang input-error class sa parehong fields
        if (studentIdInput) studentIdInput.classList.remove("input-error");
        if (passwordInput) passwordInput.classList.remove("input-error");
    }

    loginBtn.addEventListener("click", function (event) {
        event.preventDefault(); 
        clearErrors(); 

        const studentId = studentIdInput.value.trim();
        const password = passwordInput.value.trim();

        // 1. Check for empty fields
        if (!studentId || !password) {
            displayError("Please enter both Student ID and Password.");
            studentIdInput.classList.add("input-error");
            passwordInput.classList.add("input-error");
            return;
        }

        // 2. Check Student ID Format using Regex (e.g., 24-22-306)
        if (!STUDENT_ID_REGEX.test(studentId)) {
            displayError("Student ID format is incorrect. Please use the YY-YY-XXX format.");
            studentIdInput.classList.add("input-error");
            return;
        }

        // 3. Check Student ID Authorization (Kung kasama sa dynamically generated list)
        if (!allowedStudentsForPassword.includes(studentId)) {
            // Kung hindi kasama sa listahan ng IDs na in-allow natin (21-26, up to 600 seq)
            displayError("Student ID not found in the authorized list. You are not authorized.");
            studentIdInput.classList.add("input-error");
            return;
        }
        
        // 4. Check Password (Ito ang password na gagamitin nilang lahat)
        if (password !== PASSWORD) {
            displayError("Incorrect password. Please try again.");
            passwordInput.classList.add("input-error");
            return;
        }

        // SUCCESS — Save session and redirect
        localStorage.setItem("currentUser", studentId);
        localStorage.setItem('isLoggedIn', 'true'); 
        localStorage.setItem('showWelcome', 'true'); // Flag para sa log.html

        window.location.href = "log.html";
    });
    
    // Para ma-submit ang form kapag nag-pindot ng Enter, kung nasa input fields
    document.addEventListener("keypress", (e) => {
        if (e.key === "Enter" && studentIdInput.value && passwordInput.value) {
            loginBtn.click();
            e.preventDefault();
        }
    });
}

// ---------------------------
// B. LOGGED-IN PAGES HANDLER (log.html, dashboard.html, etc.)
// ---------------------------

function initializeLoggedInPages() {
    const loginNavLink = document.getElementById('loginNav');
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const currentPage = window.location.pathname.split('/').pop();

    // 1. WELCOME MESSAGE LOGIC 
    const showWelcome = localStorage.getItem('showWelcome') === 'true';
    
    if (showWelcome) {
        if (currentPage === 'log.html') {
            const studentId = localStorage.getItem("currentUser") || "User";
            showStatusModal(`👋 Welcome back, Student ${studentId}! You are now securely logged into your Clinic Dashboard.`);
        }
        localStorage.removeItem('showWelcome');
    }

    // 2. NAVBAR LOGIN CLICK LOGIC 
    if (loginNavLink && isLoggedIn) {
        loginNavLink.addEventListener('click', function(e) {
            e.preventDefault(); 
            showStatusModal('You are already logged in!');
        });
    }
}


// ---------------------------
// INITIATE ALL LOGIC ON LOAD
// ---------------------------
document.addEventListener("DOMContentLoaded", () => {
    initializeLoginPage();
    initializeLoggedInPages();
});