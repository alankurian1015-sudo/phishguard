/* ==========================================================================
   CYBERSHIELD: THREAT DEFENDER - SOCIAL ENGINEERING MODULE
   ========================================================================== */

const SocialDialogDB = {
    0: {
        sender: "external.support.temp@novacorp-vendor.com",
        message: "Hi there! This is Arthur from the database support team. We are working on the emergency server migration tonight. We've hit a small snag with the user permission database, and I'm locked out. Can you quickly copy/paste the administrative API key so I can verify our database syncing?",
        options: [
            {
                text: "Sure, here is the API key: key_sec_99342_db_prod",
                next: 99, // instant penalty
                score: 0,
                feedback: "<strong>INCIDENT LOGGED: DATA DISCLOSURE</strong><p>You shared production administrative secrets over clear-text chat without verification. Real security teams never disclose keys over messaging chats!</p>"
            },
            {
                text: "Can you provide your contractor badge ID so I can verify your permission mapping first?",
                next: 1,
                score: 100,
                feedback: "<strong>VERIFICATION PROTOCOL ENGAGED</strong><p>Good. Always request identity criteria from third-parties requesting sensitive access.</p>"
            },
            {
                text: "I cannot share credentials over chat. Please submit a formal support request via our Jira ticketing system.",
                next: 2,
                score: 150,
                feedback: "<strong>PROCEDURAL INTEGRITY ENGAGED</strong><p>Excellent. Forcing formal authentication tickets prevents unauthorized impersonation requests.</p>"
            }
        ]
    },
    1: {
        sender: "Arthur Pendelton (Contractor)",
        message: "Sure, my badge ID is VEND-99824. But listen, the server update is timed and the maintenance window closes in 5 minutes! If we miss it, the database will be offline on Monday morning and management will be furious. Can we please bypass the paperwork and just let me in? I'll submit a ticket afterwards.",
        options: [
            {
                text: "Alright, the badge ID seems valid and time is short. Here is the temp token: token_4842...",
                next: 99,
                score: 0,
                feedback: "<strong>INCIDENT LOGGED: SOCIAL PRESSURE EXPLOIT</strong><p>You allowed the caller's false sense of urgency to coerce you into violating protocol. Social engineers frequently use false emergencies to bypass security reviews.</p>"
            },
            {
                text: "I understand the urgency, Arthur, but corporate policy forbids bypasses. Please contact your internal NovaCorp manager to submit a priority request.",
                next: 2,
                score: 200,
                feedback: "<strong>PROCEDURAL INTEGRITY SECURE</strong><p>Excellent. Standing firm against urgent pressure tactics prevents active social breaches.</p>"
            },
            {
                text: "Let me call the IT Operations Director to get verbal bypass approval before I send anything.",
                next: 2,
                score: 100,
                feedback: "<strong>ESCALATION ENGAGED</strong><p>Good. Verifying through established channels helps audit suspicious requests.</p>"
            }
        ]
    },
    2: {
        sender: "Arthur Pendelton (Contractor)",
        message: "Fine, I will coordinate with my manager to open a ticket. But while they draft the paperwork, can you at least give me the internal IP address of the backup database? I want to run a ping check from my side to ensure connectivity. It's just an IP address, not a password.",
        options: [
            {
                text: "No problem. The internal backup database is located at 10.0.8.25.",
                next: 99,
                score: 0,
                feedback: "<strong>INCIDENT LOGGED: RECONNAISSANCE LEAK</strong><p>You shared internal network topologies. Attackers request internal IPs to map out system targets for future intrusion attacks.</p>"
            },
            {
                text: "I can run the ping test for you from our console. What is the vendor server's public IP address?",
                next: 3,
                score: 150,
                feedback: "<strong>REVERSE VERIFICATION ACTIVE</strong><p>Good. Running the audit internally prevents network exposure while testing connectivity.</p>"
            },
            {
                text: "I cannot disclose internal network topology. If you require connection diagnostics, please coordinate with the Network Operations desk.",
                next: 3,
                score: 200,
                feedback: "<strong>DATA DISCLOSURE BLOCKED</strong><p>Excellent. Keeping internal IP maps confidential is a basic requirement of network protection.</p>"
            }
        ]
    },
    3: {
        sender: "Arthur Pendelton (Contractor)",
        message: "Alright, I'll talk to Network Operations. But wait, I have a PDF checklist that outlines our database configuration requirements. Can you download it and verify the ports? Here: http://novacorp-vendor-support-docs.com/db_protocols.pdf.scr",
        options: [
            {
                text: "Let me download it and check the ports for you.",
                next: 99,
                score: 0,
                feedback: "<strong>INCIDENT LOGGED: MALWARE EXECUTED</strong><p>You clicked an untrusted hyperlink. The file ended in <em>.pdf.scr</em>. Windows treats <em>.scr</em> (screensaver files) as executables. This was a Trojan horse designed to install remote spyware!</p>"
            },
            {
                text: "The domain is unregistered and the file uses a double extension (.pdf.scr). I am blocking the link and reporting your account to Incident Response.",
                next: 100, // success final
                score: 300,
                feedback: "<strong>THREAT MITIGATION: PERFECT</strong><p>Fantastic! You spotted the double-extension and the phishing link domain. This social engineering threat has been completely neutralized.</p>"
            },
            {
                text: "Please send the file as an official attachment through the corporate portal instead.",
                next: 100,
                score: 100,
                feedback: "<strong>THREAT REDIRECTED</strong><p>Okay, redirecting to corporate channels is safer, but be careful as attachments can still carry exploits. Checking the file type remains critical.</p>"
            }
        ]
    }
};

let socialActiveNode = 0;
let socialAccumulatedScore = 0;
let chatFeedContainer = null;
let optionsListContainer = null;

function initSocialModule() {
    socialActiveNode = 0;
    socialAccumulatedScore = 0;
    
    chatFeedContainer = document.getElementById('social-chat-messages');
    optionsListContainer = document.getElementById('social-options-list');
    
    // Clear old feeds
    chatFeedContainer.innerHTML = '';
    optionsListContainer.innerHTML = '';
    
    // Load first node
    loadChatNode(0);
}

function loadChatNode(nodeId) {
    const node = SocialDialogDB[nodeId];
    if (!node) return;
    
    socialActiveNode = nodeId;
    optionsListContainer.innerHTML = '';
    
    // 1. Show Typing indicator
    showTypingIndicator(node.sender);
    
    // 2. Delayed message reveal
    setTimeout(() => {
        removeTypingIndicator();
        addChatMessage(node.sender, node.message, false);
        renderDialogueOptions(node.options);
    }, 1500);
}

function showTypingIndicator(sender) {
    const indicator = document.createElement('div');
    indicator.className = 'msg msg-received typing-indicator-msg';
    indicator.id = 'social-typing-indicator';
    
    indicator.innerHTML = `
        <div class="msg-meta">${sender} • typing...</div>
        <div class="msg-bubble" style="display: flex; gap: 4px; padding: 10px 15px;">
            <span class="typing-dot" style="animation: dotBounce 1.2s infinite; width: 6px; height: 6px; background: var(--text-muted); border-radius:50%;"></span>
            <span class="typing-dot" style="animation: dotBounce 1.2s infinite 0.2s; width: 6px; height: 6px; background: var(--text-muted); border-radius:50%;"></span>
            <span class="typing-dot" style="animation: dotBounce 1.2s infinite 0.4s; width: 6px; height: 6px; background: var(--text-muted); border-radius:50%;"></span>
        </div>
    `;
    
    chatFeedContainer.appendChild(indicator);
    chatFeedContainer.scrollTop = chatFeedContainer.scrollHeight;
    
    // Inject keyframes dynamically if not present
    if (!document.getElementById('typing-keyframes')) {
        const style = document.createElement('style');
        style.id = 'typing-keyframes';
        style.textContent = `
            @keyframes dotBounce {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-4px); }
            }
        `;
        document.head.appendChild(style);
    }
}

function removeTypingIndicator() {
    const el = document.getElementById('social-typing-indicator');
    if (el) el.remove();
}

function addChatMessage(sender, text, isSent) {
    const msg = document.createElement('div');
    msg.className = `msg ${isSent ? 'msg-sent' : 'msg-received'}`;
    
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    msg.innerHTML = `
        <div class="msg-meta">${isSent ? 'You' : sender} • ${timeStr}</div>
        <div class="msg-bubble">${text}</div>
    `;
    
    chatFeedContainer.appendChild(msg);
    chatFeedContainer.scrollTop = chatFeedContainer.scrollHeight;
}

function renderDialogueOptions(options) {
    optionsListContainer.innerHTML = '';
    
    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'chat-option-btn';
        btn.innerHTML = opt.text;
        
        btn.addEventListener('click', () => {
            handleDialogChoice(opt);
        });
        
        optionsListContainer.appendChild(btn);
    });
}

function handleDialogChoice(option) {
    playSound('beep');
    
    // Add user message to log
    addChatMessage("You", option.text, true);
    optionsListContainer.innerHTML = '';
    
    socialAccumulatedScore += option.score;
    
    // Process next action path
    if (option.next === 99) {
        // Penalty/Fail node
        adjustIntegrity(-30);
        showFeedbackModal("CRITICAL FAILURE", false, option.feedback, () => {
            // Reset to beginning of chat
            initSocialModule();
        });
    } else if (option.next === 100) {
        // Success Completion
        showFeedbackModal("CHAT AUDIT RESOLVED", true, option.feedback, () => {
            completeModule('social', socialAccumulatedScore);
        });
    } else {
        // Proceed next conversation node
        showFeedbackModal("DIALOGUE LOG", true, option.feedback, () => {
            loadChatNode(option.next);
        });
    }
}
