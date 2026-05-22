/* ==========================================================================
   CYBERSHIELD: THREAT DEFENDER - FIREWALL SIMULATOR MODULE
   ========================================================================== */

let firewallBlacklist = ["185.220.101.4"]; // Start with one known malicious IP
let firewallSimInterval = null;
let firewallActivePackets = [];
let firewallStats = { blocked: 0, allowed: 0, intrusions: 0 };
let firewallScore = 0;
let packetsSpawnedCount = 0;
const TOTAL_PACKETS_TO_SPAWN = 10;
let simulationRunning = false;

// Predefined list of floating packets
const PacketDataStream = [
    { port: 80, label: "HTTP", ip: "64.233.160.1", isAttack: false },
    { port: 22, label: "SSH", ip: "43.129.54.9", isAttack: true },
    { port: 25, label: "SMTP", ip: "209.85.220.65", isAttack: false },
    { port: 21, label: "FTP", ip: "198.51.100.8", isAttack: true },
    { port: 80, label: "HTTP", ip: "185.220.101.4", isAttack: true }, // Blacklisted IP threat
    { port: 80, label: "HTTP", ip: "8.8.8.8", isAttack: false },
    { port: 22, label: "SSH", ip: "220.191.32.18", isAttack: true },
    { port: 25, label: "SMTP", ip: "192.0.2.14", isAttack: false },
    { port: 80, label: "HTTP", ip: "185.220.101.4", isAttack: true }, // Blacklisted IP threat
    { port: 80, label: "HTTP", ip: "142.250.190.46", isAttack: false }
];

function initFirewallModule() {
    stopFirewallSimulation();
    firewallScore = 0;
    firewallStats = { blocked: 0, allowed: 0, intrusions: 0 };
    packetsSpawnedCount = 0;
    
    updateFirewallStats();
    renderBlacklistTags();
    
    // Toggle instructions display
    document.getElementById('fw-wait-msg').classList.remove('hidden');
    document.getElementById('fw-start-sim-btn').disabled = false;
    document.getElementById('fw-start-sim-btn').style.opacity = 1;
}

function renderBlacklistTags() {
    const container = document.getElementById('fw-blacklist-tags');
    container.innerHTML = '';
    
    firewallBlacklist.forEach(ip => {
        const tag = document.createElement('span');
        tag.className = 'blacklist-tag';
        tag.innerHTML = `
            ${ip}
            <button class="btn-remove-tag" data-ip="${ip}">&times;</button>
        `;
        
        tag.querySelector('.btn-remove-tag').addEventListener('click', (e) => {
            const ipToRemove = e.target.getAttribute('data-ip');
            firewallBlacklist = firewallBlacklist.filter(item => item !== ipToRemove);
            playSound('beep');
            renderBlacklistTags();
        });
        
        container.appendChild(tag);
    });
}

function addIpToBlacklist() {
    const input = document.getElementById('fw-ip-input');
    const ip = input.value.trim();
    
    // Simple IPv4 regex validation
    const ipv4Regex = /^((25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    if (!ipv4Regex.test(ip)) {
        playSound('error');
        alert("Invalid IPv4 address format. Please enter a valid address (e.g. 192.168.1.1).");
        return;
    }
    
    if (firewallBlacklist.includes(ip)) {
        alert("IP address is already blacklisted.");
        return;
    }
    
    firewallBlacklist.push(ip);
    input.value = '';
    playSound('beep');
    renderBlacklistTags();
}

function startFirewallSimulation() {
    if (simulationRunning) return;
    simulationRunning = true;
    
    playSound('alert');
    
    document.getElementById('fw-wait-msg').classList.add('hidden');
    document.getElementById('fw-start-sim-btn').disabled = true;
    document.getElementById('fw-start-sim-btn').style.opacity = 0.5;
    
    // Clear old visual packet elements
    const board = document.getElementById('fw-packets-container');
    board.innerHTML = '';
    
    firewallActivePackets = [];
    packetsSpawnedCount = 0;
    
    // Start interval loop to spawn packets
    firewallSimInterval = setInterval(() => {
        if (packetsSpawnedCount < TOTAL_PACKETS_TO_SPAWN) {
            spawnPacketNode(PacketDataStream[packetsSpawnedCount]);
            packetsSpawnedCount++;
        } else if (firewallActivePackets.length === 0) {
            // Simulation complete!
            stopFirewallSimulation();
            evaluateFirewallPerformance();
        }
    }, 1800);
    
    // Launch standard animation frame runner
    requestAnimationFrame(animateFirewallPackets);
}

function spawnPacketNode(data) {
    const board = document.getElementById('fw-packets-container');
    const node = document.createElement('div');
    
    node.className = `packet-node ${data.isAttack ? 'packet-danger' : 'packet-safe'}`;
    node.style.top = `${25 + Math.random() * 50}%`; // Randomize vertical lane
    node.innerHTML = `
        <span class="packet-label">${data.label}</span>
        <span class="packet-port-lbl">P:${data.port}</span>
        <span class="packet-port-lbl" style="font-size:5px;">${data.ip}</span>
    `;
    
    board.appendChild(node);
    
    // Track logic position, speed, and state
    firewallActivePackets.push({
        element: node,
        data: data,
        x: -10, // Percent position offset start
        speed: 0.6 + Math.random() * 0.4, // speed scale
        checked: false
    });
}

function animateFirewallPackets() {
    if (!simulationRunning) return;
    
    const gateLinePct = 60; // 60% line position matching css
    
    // Check firewall settings in real-time
    const httpAllowed = document.getElementById('fw-rule-http').checked;
    const sshAllowed = document.getElementById('fw-rule-ssh').checked;
    const ftpAllowed = document.getElementById('fw-rule-ftp').checked;
    const smtpAllowed = document.getElementById('fw-rule-smtp').checked;
    
    for (let i = firewallActivePackets.length - 1; i >= 0; i--) {
        const p = firewallActivePackets[i];
        p.x += p.speed;
        p.element.style.left = `${p.x}%`;
        
        // Evaluate logic at the firewall threshold
        if (!p.checked && p.x >= gateLinePct) {
            p.checked = true;
            
            // Check rules configuration
            let portBlockedByRules = false;
            if (p.data.port === 80 && !httpAllowed) portBlockedByRules = true;
            if (p.data.port === 22 && !sshAllowed) portBlockedByRules = true;
            if (p.data.port === 21 && !ftpAllowed) portBlockedByRules = true;
            if (p.data.port === 25 && !smtpAllowed) portBlockedByRules = true;
            
            const ipBlacklisted = firewallBlacklist.includes(p.data.ip);
            const isBlocked = portBlockedByRules || ipBlacklisted;
            
            if (isBlocked) {
                // Packet Blocked!
                p.element.style.transform = 'scale(0)';
                p.element.style.opacity = '0';
                p.element.style.transition = 'transform 0.2s, opacity 0.2s';
                
                setTimeout(() => {
                    if (p.element.parentNode) p.element.parentNode.removeChild(p.element);
                }, 200);
                
                firewallActivePackets.splice(i, 1);
                
                // Score action
                if (p.data.isAttack) {
                    firewallScore += 80;
                    firewallStats.blocked++;
                    playSound('beep');
                } else {
                    // Blocked valid business traffic!
                    firewallScore = Math.max(0, firewallScore - 30);
                    firewallStats.blocked++;
                    adjustIntegrity(-5); // Minor system friction
                    showFloatingNotification(p.element, "BLOCKED CLEAN TRAFFIC", "danger");
                }
                updateFirewallStats();
                continue;
            }
        }
        
        // Allowed packet reaches internal network (100% boundary)
        if (p.x >= 100) {
            p.element.style.opacity = '0';
            p.element.style.transition = 'opacity 0.2s';
            
            setTimeout(() => {
                if (p.element.parentNode) p.element.parentNode.removeChild(p.element);
            }, 200);
            
            firewallActivePackets.splice(i, 1);
            
            // Score Allowed action
            if (p.data.isAttack) {
                // Intrusion vector compromise!
                firewallStats.intrusions++;
                adjustIntegrity(-20);
                showFloatingNotification(p.element, "INTRUSION VECTOR ALERT", "danger");
            } else {
                firewallScore += 50;
                firewallStats.allowed++;
            }
            updateFirewallStats();
        }
    }
    
    requestAnimationFrame(animateFirewallPackets);
}

function showFloatingNotification(originElement, text, type) {
    const visualBoard = document.getElementById('fw-grid-board');
    const alertLabel = document.createElement('div');
    alertLabel.style.position = 'absolute';
    alertLabel.style.top = originElement.style.top;
    alertLabel.style.left = originElement.style.left;
    alertLabel.style.fontFamily = 'var(--font-tech)';
    alertLabel.style.fontSize = '9px';
    alertLabel.style.fontWeight = 'bold';
    alertLabel.style.padding = '4px 8px';
    alertLabel.style.borderRadius = '3px';
    alertLabel.style.zIndex = '30';
    alertLabel.style.pointerEvents = 'none';
    
    if (type === 'danger') {
        alertLabel.style.background = 'rgba(255, 0, 85, 0.15)';
        alertLabel.style.border = '1px solid var(--red)';
        alertLabel.style.color = 'var(--red)';
        alertLabel.style.boxShadow = '0 0 10px var(--red)';
    }
    alertLabel.textContent = text;
    visualBoard.appendChild(alertLabel);
    
    // Animate up and fade out
    let opacity = 1;
    let topVal = parseFloat(originElement.style.top);
    const fadeTimer = setInterval(() => {
        opacity -= 0.05;
        topVal -= 0.5;
        alertLabel.style.opacity = opacity;
        alertLabel.style.top = `${topVal}%`;
        
        if (opacity <= 0) {
            clearInterval(fadeTimer);
            if (alertLabel.parentNode) alertLabel.parentNode.removeChild(alertLabel);
        }
    }, 50);
}

function updateFirewallStats() {
    document.getElementById('fw-stat-blocked').textContent = firewallStats.blocked;
    document.getElementById('fw-stat-allowed').textContent = firewallStats.allowed;
    
    const intrusionEl = document.getElementById('fw-stat-intrusions');
    intrusionEl.textContent = firewallStats.intrusions;
    if (firewallStats.intrusions > 0) {
        intrusionEl.className = 'text-danger';
    } else {
        intrusionEl.className = '';
    }
}

function stopFirewallSimulation() {
    simulationRunning = false;
    if (firewallSimInterval) {
        clearInterval(firewallSimInterval);
        firewallSimInterval = null;
    }
}

function evaluateFirewallPerformance() {
    // If intrusions occurred, force rebuild
    if (firewallStats.intrusions > 0) {
        showFeedbackModal("FIREWALL COMPROMISED", false, `
            <p class="text-danger"><strong>INTRUSIONS DETECTED: ${firewallStats.intrusions}</strong></p>
            <p>Your firewall configuration allowed malicious attack packets to penetrate the corporate network.</p>
            <p><strong>Security Tip</strong>: Close open ports that are not actively required for corporate business operations (e.g. shut down SSH Port 22 and FTP Port 21 if no administrators are connecting). Remember to add flagged intruder IPs to the blacklist!</p>
            <p>Deploy security rules and try again.</p>
        `, () => {
            initFirewallModule();
        });
    } else {
        // Success clearance!
        completeModule('firewall', firewallScore);
    }
}

// Bind events
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('fw-add-ip-btn').addEventListener('click', addIpToBlacklist);
    document.getElementById('fw-ip-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addIpToBlacklist();
    });
    
    document.getElementById('fw-start-sim-btn').addEventListener('click', startFirewallSimulation);
});
