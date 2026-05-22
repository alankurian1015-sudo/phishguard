/* ==========================================================================
   CYBERSHIELD: THREAT DEFENDER - STATE ENGINE & COMMAND ROUTER
   ========================================================================== */

const GameState = {
    integrity: 100,
    score: 0,
    activeModule: null,
    modulesCompleted: {
        phishing: false,
        firewall: false,
        passwords: false,
        social: false
    },
    moduleScores: {
        phishing: 0,
        firewall: 0,
        passwords: 0,
        social: 0
    },
    audioEnabled: true
};

let audioCtx = null;

// Initialize audio context lazily on user interaction
function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

// Synthesize sound effects using Web Audio API (No files needed!)
function playSound(type) {
    if (!GameState.audioEnabled) return;
    initAudio();
    if (!audioCtx) return;
    
    // Resume context if suspended (browser security)
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    try {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        const now = audioCtx.currentTime;
        
        if (type === 'beep') {
            osc.frequency.setValueAtTime(800, now);
            gainNode.gain.setValueAtTime(0.04, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc.start(now);
            osc.stop(now + 0.08);
        } 
        else if (type === 'success') {
            // Upward futuristic arpeggio
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.setValueAtTime(554.37, now + 0.06); // C#
            osc.frequency.setValueAtTime(659.25, now + 0.12); // E
            osc.frequency.setValueAtTime(880, now + 0.18); // A
            gainNode.gain.setValueAtTime(0.04, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
            osc.start(now);
            osc.stop(now + 0.40);
        } 
        else if (type === 'error') {
            // Distorted descending alarm tone
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(160, now);
            osc.frequency.linearRampToValueAtTime(80, now + 0.25);
            gainNode.gain.setValueAtTime(0.06, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.start(now);
            osc.stop(now + 0.25);
        } 
        else if (type === 'alert') {
            // Repeating synth pulse
            osc.frequency.setValueAtTime(1000, now);
            gainNode.gain.setValueAtTime(0.04, now);
            gainNode.gain.setValueAtTime(0.0, now + 0.1);
            gainNode.gain.setValueAtTime(0.04, now + 0.15);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
        }
    } catch (e) {
        console.warn("Audio Synthesis Failed: ", e);
    }
}

// HUD UI Sync
function updateHUD() {
    const integrityVal = document.getElementById('hud-integrity-val');
    const integrityBar = document.getElementById('hud-integrity-bar');
    const scoreVal = document.getElementById('hud-score-val');
    
    // Update score with padding zeros
    scoreVal.textContent = String(GameState.score).padStart(5, '0');
    
    // Update Integrity text and health bar width
    integrityVal.textContent = `${GameState.integrity}%`;
    integrityBar.style.width = `${GameState.integrity}%`;
    
    // Apply danger styles if integrity is low
    if (GameState.integrity <= 30) {
        integrityBar.classList.add('low-health');
        integrityVal.className = 'hud-stat-num text-danger';
    } else {
        integrityBar.classList.remove('low-health');
        integrityVal.className = 'hud-stat-num text-success';
    }
}

// Adjust System Health
function adjustIntegrity(amount) {
    GameState.integrity = Math.max(0, Math.min(100, GameState.integrity + amount));
    updateHUD();
    
    if (amount < 0) {
        playSound('error');
        // Flash screen indicator for damage
        document.body.style.animation = 'damageFlash 0.3s forwards';
        setTimeout(() => {
            document.body.style.animation = '';
        }, 300);
    }
    
    if (GameState.integrity <= 0) {
        triggerGameOver();
    }
}

// Add Score Points
function addScore(amount) {
    GameState.score += amount;
    updateHUD();
}

// Modal dialog display utility
function showFeedbackModal(title, isSuccess, htmlContent, onConfirmCallback) {
    const backdrop = document.getElementById('modal-feedback-backdrop');
    const header = document.getElementById('modal-feedback-header');
    const titleEl = document.getElementById('modal-feedback-title');
    const bodyEl = document.getElementById('modal-feedback-body');
    const okBtn = document.getElementById('modal-feedback-ok-btn');
    
    titleEl.textContent = title;
    bodyEl.innerHTML = htmlContent;
    
    // Set headers
    header.className = 'modal-header';
    if (isSuccess) {
        header.classList.add('modal-success-header');
        playSound('success');
    } else {
        header.classList.add('modal-danger-header');
        playSound('error');
    }
    
    backdrop.classList.remove('hidden');
    
    // Clean listener injection
    const handleConfirm = () => {
        backdrop.classList.add('hidden');
        okBtn.removeEventListener('click', handleConfirm);
        playSound('beep');
        if (onConfirmCallback) onConfirmCallback();
    };
    okBtn.addEventListener('click', handleConfirm);
}

// Switch between screens
function switchView(screenId) {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(s => s.classList.add('hidden'));
    
    const activeScreen = document.getElementById(`screen-${screenId}`);
    if (activeScreen) {
        activeScreen.classList.remove('hidden');
    }
    
    // HUD Visibility Configuration
    const hudHeader = document.getElementById('hud-header');
    if (screenId === 'landing' || screenId === 'debrief' || screenId === 'library') {
        hudHeader.classList.add('hidden');
    } else {
        hudHeader.classList.remove('hidden');
        const hudTitle = document.getElementById('hud-title');
        if (screenId === 'select') {
            hudTitle.textContent = "COMMAND CENTER";
        } else if (screenId === 'phishing') {
            hudTitle.textContent = "SECTOR 01 // EMAIL AUDITOR";
        } else if (screenId === 'firewall') {
            hudTitle.textContent = "SECTOR 02 // FIREWALL RULESET";
        } else if (screenId === 'passwords') {
            hudTitle.textContent = "SECTOR 03 // PASSWORDS SENTINEL";
        } else if (screenId === 'social') {
            hudTitle.textContent = "SECTOR 04 // AGENT MESSENGER";
        }
    }
    
    // Auto-scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Start specific module
function deployModule(moduleId) {
    GameState.activeModule = moduleId;
    switchView(moduleId);
    playSound('alert');
    
    // Initialize module controllers dynamically
    if (moduleId === 'phishing') {
        initPhishingModule();
    } else if (moduleId === 'firewall') {
        initFirewallModule();
    } else if (moduleId === 'passwords') {
        initPasswordsModule();
    } else if (moduleId === 'social') {
        initSocialModule();
    }
}

// Handle completion of a module
function completeModule(moduleId, score) {
    GameState.modulesCompleted[moduleId] = true;
    GameState.moduleScores[moduleId] = score;
    addScore(score);
    
    // Update badge status in selector screen
    const badge = document.getElementById(`badge-${moduleId}`);
    if (badge) {
        badge.className = 'level-badge status-solved';
        badge.textContent = 'MITIGATED';
    }
    
    // Disable deploy button in Selector view or mark as replay
    const card = document.getElementById(`card-${moduleId}`);
    const button = card.querySelector('.select-deploy-btn');
    if (button) {
        button.textContent = 'RE-DEPLOY COUNTERMEASURES';
        button.className = 'btn btn-secondary btn-block select-deploy-btn';
    }
    
    // Check if campaign is finished
    const allFinished = Object.values(GameState.modulesCompleted).every(v => v === true);
    if (allFinished) {
        const certBtn = document.getElementById('select-certificate-btn');
        certBtn.classList.remove('hidden');
    }
    
    switchView('select');
    showFeedbackModal("VECTOR MITIGATED", true, `
        <p><strong>Congratulations, Commander!</strong></p>
        <p>You have successfully secured <strong>Sector ${moduleId.toUpperCase()}</strong>.</p>
        <p>Your action mitigations earned you <strong>+${score} XP</strong> to the core shield core grid.</p>
        <p>Return to Command Center to resolve remaining security vectors.</p>
    `);
}

// Game Over state triggered
function triggerGameOver() {
    playSound('error');
    showFeedbackModal("SYSTEM INTEGRITY CRITICAL", false, `
        <p class="text-danger"><strong>CRITICAL GRID COMPROMISE</strong></p>
        <p>Your System Integrity has dropped to 0%. NovaCorp mainframe networks have been successfully breached by active cyber threat units.</p>
        <p>Mitigation score achieved: <strong>${GameState.score} XP</strong>.</p>
        <p>Click below to re-initialize security protocols and try again.</p>
    `, () => {
        resetCampaign();
    });
}

// Generate the final debrief score screen
function generateEvaluationReport() {
    switchView('debrief');
    playSound('success');
    
    // Set score elements
    document.getElementById('debrief-final-score').textContent = String(GameState.score).padStart(5, '0');
    
    // Determine rank
    let rank = "JUNIOR SECURITY ANALYST";
    let certLevel = "LEVEL ALPHA";
    if (GameState.score >= 2500) {
        rank = "CHIEF SECURITY OFFICER (CSO)";
        certLevel = "LEVEL MASTER SHIELD";
    } else if (GameState.score >= 1800) {
        rank = "SENIOR INCIDENT RESPONDER";
        certLevel = "LEVEL DELTA ADVANCED";
    } else if (GameState.score >= 1000) {
        rank = "SECURITY AUDIT SPECALIST";
        certLevel = "LEVEL BETA";
    }
    
    document.getElementById('debrief-rank-name').textContent = rank;
    document.getElementById('cert-eval-name').textContent = `RANK achieved: ${rank} (${certLevel})`;
    
    // Clear reports
    const reportList = ['phishing', 'firewall', 'passwords', 'social'];
    reportList.forEach(mod => {
        const span = document.getElementById(`debrief-stat-${mod}`);
        if (span) {
            const completed = GameState.modulesCompleted[mod];
            const score = GameState.moduleScores[mod];
            span.textContent = completed ? `CLEAR (+${score} XP)` : "COMPROMISED";
            span.className = completed ? "text-success" : "text-danger";
        }
    });

    // Set Certificate Date
    const today = new Date();
    document.getElementById('cert-date').textContent = today.toISOString().split('T')[0];
}

// Reset Game state fully
function resetCampaign() {
    GameState.integrity = 100;
    GameState.score = 0;
    GameState.activeModule = null;
    Object.keys(GameState.modulesCompleted).forEach(k => {
        GameState.modulesCompleted[k] = false;
        GameState.moduleScores[k] = 0;
        
        // Reset Selector badges
        const badge = document.getElementById(`badge-${k}`);
        if (badge) {
            badge.className = 'level-badge status-unsolved';
            badge.textContent = 'UNMITIGATED';
        }
        
        // Reset deploy button styles
        const card = document.getElementById(`card-${k}`);
        if (card) {
            const button = card.querySelector('.select-deploy-btn');
            if (button) {
                button.textContent = `DEPLOY ${k.toUpperCase() === 'SOCIAL' ? 'AGENT-X' : k.toUpperCase() === 'PASSWORDS' ? 'SENTINEL' : k.toUpperCase()}`;
                button.className = 'btn btn-primary btn-block select-deploy-btn';
            }
        }
    });
    
    document.getElementById('select-certificate-btn').classList.add('hidden');
    updateHUD();
    switchView('landing');
}

// Attach event listeners when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    // 1. Landing Screen buttons
    document.getElementById('landing-start-btn').addEventListener('click', () => {
        initAudio();
        playSound('beep');
        switchView('select');
    });
    document.getElementById('landing-library-btn').addEventListener('click', () => {
        initAudio();
        playSound('beep');
        switchView('library');
    });
    document.getElementById('library-back-btn').addEventListener('click', () => {
        playSound('beep');
        switchView('landing');
    });
    
    // 2. Audio settings toggle
    document.getElementById('toggle-audio-btn').addEventListener('click', () => {
        GameState.audioEnabled = !GameState.audioEnabled;
        const statusTxt = document.getElementById('audio-status-txt');
        statusTxt.textContent = GameState.audioEnabled ? "AUDIO: ON" : "AUDIO: OFF";
        if (GameState.audioEnabled) {
            initAudio();
            playSound('beep');
        }
    });

    // 3. Command center level buttons
    document.querySelectorAll('.select-deploy-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const level = e.target.getAttribute('data-level');
            deployModule(level);
        });
    });
    document.getElementById('select-back-btn').addEventListener('click', () => {
        playSound('beep');
        switchView('landing');
    });
    document.getElementById('select-certificate-btn').addEventListener('click', () => {
        generateEvaluationReport();
    });

    // 4. HUD abort button
    document.getElementById('hud-quit-btn').addEventListener('click', () => {
        playSound('error');
        showFeedbackModal("ABORT MISSION", false, `
            <p>Are you sure you want to abort the current security mission?</p>
            <p>You will lose all immediate threat progress for this sector and return to Command Center.</p>
        `, () => {
            switchView('select');
        });
    });
    
    // 5. Debrief screen actions
    document.getElementById('debrief-restart-btn').addEventListener('click', () => {
        resetCampaign();
    });
    document.getElementById('debrief-print-btn').addEventListener('click', () => {
        playSound('success');
        window.print();
    });

    // Initialize UI hud display
    updateHUD();
});
