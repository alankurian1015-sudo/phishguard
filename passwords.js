/* ==========================================================================
   CYBERSHIELD: THREAT DEFENDER - PASSWORDS SENTINEL MODULE
   ========================================================================== */

let pwSandbox1Secure = false;
let pwSandbox2Secure = false;
let pwOsintTries = 3;
let pwBaseScore = 300;

function initPasswordsModule() {
    pwSandbox1Secure = false;
    pwSandbox2Secure = false;
    pwOsintTries = 3;
    pwBaseScore = 300;
    
    // Reset Sandbox 1 views
    const testInput = document.getElementById('pw-test-input');
    testInput.value = '';
    testInput.type = 'password';
    document.getElementById('pw-toggle-visible').textContent = "SHOW";
    
    document.getElementById('pw-strength-bar').style.width = '0%';
    document.getElementById('pw-verdict-label').textContent = 'WEAK PASSWORD';
    document.getElementById('pw-verdict-label').className = 'pw-verdict text-danger';
    document.getElementById('pw-stat-entropy').textContent = '0 bits';
    document.getElementById('pw-stat-time').textContent = 'Instantaneous';
    document.getElementById('pw-stat-time').className = 'pw-stat-val text-danger';
    document.getElementById('pw-feedback-tips').innerHTML = `
        <p class="text-warning"><strong>TASK:</strong> Create and enter a password that yields at least <strong>80 bits of entropy</strong> to secure Sandbox 1.</p>
    `;
    
    // Reset Sandbox 2 views
    const osintInput = document.getElementById('osint-pass-input');
    osintInput.value = '';
    osintInput.disabled = false;
    document.getElementById('osint-submit-btn').disabled = false;
    
    const errLbl = document.getElementById('osint-error-lbl');
    errLbl.classList.add('hidden');
    errLbl.textContent = 'CREDENTIALS INVALID. ACCOUNT LOCK IN 3 TRIES.';
}

function handlePasswordStrengthInput() {
    const input = document.getElementById('pw-test-input');
    const pwd = input.value;
    
    if (!pwd) {
        document.getElementById('pw-strength-bar').style.width = '0%';
        document.getElementById('pw-verdict-label').textContent = 'WEAK PASSWORD';
        document.getElementById('pw-verdict-label').className = 'pw-verdict text-danger';
        document.getElementById('pw-stat-entropy').textContent = '0 bits';
        document.getElementById('pw-stat-time').textContent = 'Instantaneous';
        document.getElementById('pw-stat-time').className = 'pw-stat-val text-danger';
        return;
    }
    
    // 1. Calculate pool size
    let pool = 0;
    let poolTypes = [];
    if (/[a-z]/.test(pwd)) { pool += 26; poolTypes.push("lowercase"); }
    if (/[A-Z]/.test(pwd)) { pool += 26; poolTypes.push("uppercase"); }
    if (/[0-9]/.test(pwd)) { pool += 10; poolTypes.push("numbers"); }
    if (/[^a-zA-Z0-9]/.test(pwd)) { pool += 33; poolTypes.push("symbols"); }
    
    // 2. Entropy
    const entropy = Math.round(pwd.length * Math.log2(pool));
    document.getElementById('pw-stat-entropy').textContent = `${entropy} bits`;
    
    // 3. Gauge width and color verdict
    const bar = document.getElementById('pw-strength-bar');
    const verdict = document.getElementById('pw-verdict-label');
    
    let strengthClass = 'text-danger';
    let strengthTxt = 'WEAK (VULNERABLE)';
    let barPct = Math.min(100, (entropy / 90) * 100);
    
    if (entropy >= 80) {
        strengthClass = 'text-success';
        strengthTxt = 'EXCELLENT (SECURE)';
        bar.style.backgroundColor = 'var(--green)';
        bar.style.boxShadow = '0 0 10px var(--green)';
    } else if (entropy >= 60) {
        strengthClass = 'text-cyan';
        strengthTxt = 'STRONG';
        bar.style.backgroundColor = 'var(--cyan)';
        bar.style.boxShadow = '0 0 10px var(--cyan)';
    } else if (entropy >= 40) {
        strengthClass = 'text-warning';
        strengthTxt = 'MODERATE';
        bar.style.backgroundColor = 'var(--warning-orange)';
        bar.style.boxShadow = '0 0 10px var(--warning-orange)';
    } else {
        bar.style.backgroundColor = 'var(--red)';
        bar.style.boxShadow = '0 0 10px var(--red)';
    }
    
    bar.style.width = `${barPct}%`;
    verdict.textContent = strengthTxt;
    verdict.className = `pw-verdict ${strengthClass}`;
    
    // 4. Time calculations
    const timeInfo = getEstimatedCrackTime(pool, pwd.length);
    const timeEl = document.getElementById('pw-stat-time');
    timeEl.textContent = timeInfo.text;
    timeEl.className = `pw-stat-val ${timeInfo.colorClass}`;
    
    // 5. Structure recommendations
    let tips = [];
    if (pwd.length < 12) tips.push("Increase length (aim for 14+ characters). Length boosts security exponentially.");
    if (!/[A-Z]/.test(pwd)) tips.push("Add uppercase letters.");
    if (!/[0-9]/.test(pwd)) tips.push("Add numbers.");
    if (!/[^a-zA-Z0-9]/.test(pwd)) tips.push("Add symbols/punctuation.");
    
    const tipsBox = document.getElementById('pw-feedback-tips');
    if (entropy >= 80) {
        tipsBox.innerHTML = `<p class="text-success"><strong>✓ Sandbox 1 Secure!</strong> Entropy requirement satisfied. Highly immune to brute force.</p>`;
        
        if (!pwSandbox1Secure) {
            pwSandbox1Secure = true;
            playSound('success');
            checkPasswordLevelCompletion();
        }
    } else {
        pwSandbox1Secure = false;
        tipsBox.innerHTML = `
            <p class="text-warning"><strong>Recommendations:</strong></p>
            <ul>
                ${tips.map(t => `<li>${t}</li>`).join('')}
            </ul>
        `;
    }
}

function getEstimatedCrackTime(pool, length) {
    const totalCombinations = Math.pow(pool, length);
    const gpuCrackRate = 1e11; // 100 Billion combinations verified per second
    const averageCrackingTimeSeconds = totalCombinations / (2 * gpuCrackRate);
    
    if (averageCrackingTimeSeconds < 1) {
        return { text: "Instantaneous (less than 1 sec)", colorClass: "text-danger" };
    }
    if (averageCrackingTimeSeconds < 60) {
        return { text: `${Math.round(averageCrackingTimeSeconds)} seconds`, colorClass: "text-danger" };
    }
    const mins = averageCrackingTimeSeconds / 60;
    if (mins < 60) {
        return { text: `${Math.round(mins)} minutes`, colorClass: "text-danger" };
    }
    const hours = mins / 60;
    if (hours < 24) {
        return { text: `${Math.round(hours)} hours`, colorClass: "text-warning" };
    }
    const days = hours / 24;
    if (days < 365) {
        return { text: `${Math.round(days)} days`, colorClass: "text-warning" };
    }
    const years = days / 365;
    if (years < 1000) {
        return { text: `${Math.round(years)} years`, colorClass: "text-cyan" };
    }
    const centuries = years / 100;
    if (centuries < 1000000) {
        return { text: `${Math.round(centuries).toLocaleString()} centuries`, colorClass: "text-success" };
    }
    return { text: "Infinite (Immune to brute-force)", colorClass: "text-success" };
}

function verifyOsintPasswordGuess() {
    const input = document.getElementById('osint-pass-input');
    const guess = input.value.trim();
    
    // Clue answers: Dog Name (CamelCase) = Buster, Favorite Team (ALL CAPS) = GIANTS, Birth Year = 1984
    // Target answer: BusterGIANTS1984
    const correctAnswer = "BusterGIANTS1984";
    const errLbl = document.getElementById('osint-error-lbl');
    
    if (guess === correctAnswer) {
        pwSandbox2Secure = true;
        playSound('success');
        
        input.disabled = true;
        document.getElementById('osint-submit-btn').disabled = true;
        errLbl.classList.add('hidden');
        
        showFeedbackModal("CREDENTIAL RECOVERED", true, `
            <p><strong>Bypass Successful!</strong></p>
            <p>You correctly guessed the user's password using public OSINT profile clues: <strong>BusterGIANTS1984</strong>.</p>
            <p>This illustrates how attackers gather crumbs from social media (names, years, locations) to bypass authentication without needing technical hacks.</p>
        `, () => {
            checkPasswordLevelCompletion();
        });
    } else {
        pwOsintTries--;
        playSound('error');
        
        // Subtract XP reward potential
        pwBaseScore = Math.max(100, pwBaseScore - 100);
        
        if (pwOsintTries > 0) {
            errLbl.textContent = `CREDENTIALS INVALID. ${pwOsintTries} TRIES REMAINING BEFORE LOCKOUT.`;
            errLbl.classList.remove('hidden');
        } else {
            // Lockout! Penalize Integrity, reset
            adjustIntegrity(-20);
            pwOsintTries = 3;
            pwBaseScore = 300;
            input.value = '';
            
            showFeedbackModal("GATEWAY SHUTDOWN", false, `
                <p class="text-danger"><strong>INTRUSION LIMIT EXCEEDED</strong></p>
                <p>Mark Jenkins' account has been locked due to excessive authentication failures.</p>
                <p>System Integrity penalization: <strong>-20% HP</strong>.</p>
                <p>The lockscreen has re-initialized. Audit clues and try again.</p>
            `, () => {
                errLbl.textContent = 'CREDENTIALS INVALID. ACCOUNT LOCK IN 3 TRIES.';
                errLbl.classList.remove('hidden');
            });
        }
    }
}

function checkPasswordLevelCompletion() {
    if (pwSandbox1Secure && pwSandbox2Secure) {
        const totalXPEarned = 300 + pwBaseScore; // 300 from entropy + OSINT score
        completeModule('passwords', totalXPEarned);
    }
}

// Bind events
document.addEventListener('DOMContentLoaded', () => {
    const testInput = document.getElementById('pw-test-input');
    testInput.addEventListener('input', handlePasswordStrengthInput);
    
    document.getElementById('pw-toggle-visible').addEventListener('click', (e) => {
        playSound('beep');
        if (testInput.type === 'password') {
            testInput.type = 'text';
            e.target.textContent = "HIDE";
        } else {
            testInput.type = 'password';
            e.target.textContent = "SHOW";
        }
    });
    
    document.getElementById('osint-submit-btn').addEventListener('click', verifyOsintPasswordGuess);
    document.getElementById('osint-pass-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') verifyOsintPasswordGuess();
    });
});
