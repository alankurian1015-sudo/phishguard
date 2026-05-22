/* ==========================================================================
   CYBERSHIELD: THREAT DEFENDER - PHISHING AUDITOR MODULE
   ========================================================================== */

const PhishingEmailsDB = [
    {
        id: 1,
        subject: "Security Update: Re-authenticate credentials immediately",
        from: "NovaCorp IT Support <admin@novacorp-support.com>",
        date: "May 22, 2026 14:32:11",
        body: `
            <p>Dear NovaCorp Employee,</p>
            <p>We are migrating our Active Directory LDAP servers. To ensure you do not lose access to internal servers, files, and email folders, you must verify your corporate credentials within the next 24 hours.</p>
            <p>Please click the secure validation link below to sync your key card permissions:</p>
            <p style="margin: 15px 0;"><a data-href="http://novacorp-ldap.secure-auth-update.com/login" href="#" class="email-link">https://novacorp.com/security/verify-credential</a></p>
            <p>Failure to verify within the time limit will result in automatic IT service lockout.</p>
            <p>Best Regards,<br>NovaCorp Server Admin Team</p>
        `,
        isPhish: true,
        headers: {
            "Return-Path": "<spammer@hackermail.net>",
            "Received": "from mail.secure-auth-update.com (185.220.101.4) by mx.novacorp.com; SMTP",
            "SPF": "FAIL (sender domain novacorp-support.com does not authorize 185.220.101.4)",
            "DKIM": "FAIL (signature mismatch)",
            "DMARC": "FAIL"
        },
        explanation: `
            <p><strong>THREAT MITIGATION: SUCCESS</strong></p>
            <p>This was indeed a <strong>Phishing Attack</strong>. Here are the key indicators:</p>
            <ul>
                <li><strong>Sender Domain</strong>: The email was from <em>novacorp-support.com</em>. NovaCorp's official domain is <em>novacorp.com</em>. Attackers register similar names to spoof brands.</li>
                <li><strong>Hyperlink Spoofing</strong>: While the text showed <em>https://novacorp.com/...</em>, hovering over the link revealed the true destination was <em>http://novacorp-ldap.secure-auth-update.com/login</em>.</li>
                <li><strong>Verification Failures</strong>: SPF, DKIM, and DMARC verification reports all failed, proving the sender was pretending to be IT.</li>
                <li><strong>High Urgency Threat</strong>: Threatening automatic account lockout is a classic psychological tactic to force panic reactions.</li>
            </ul>
        `
    },
    {
        id: 2,
        subject: "W-2 Tax Forms Available Online",
        from: "NovaCorp Human Resources <hr@novacorp.com>",
        date: "May 22, 2026 09:15:04",
        body: `
            <p>Hi Team,</p>
            <p>Your annual W-2 wage and tax documentation is now ready for retrieval. You can access it online through our third-party provider, ADP, or directly via the NovaCorp Intranet HR Portal.</p>
            <p>To view your documents, log in securely here:</p>
            <p style="margin: 15px 0;"><a data-href="https://intranet.novacorp.com/payroll/w2" href="#" class="email-link">intranet.novacorp.com/payroll/w2</a></p>
            <p>If you have any questions regarding your forms, please contact HR at extension 4402.</p>
            <p>Thank you,<br>NovaCorp HR Department</p>
        `,
        isPhish: false,
        headers: {
            "Return-Path": "<hr@novacorp.com>",
            "Received": "from mail.novacorp.com (10.0.1.25) by mx.novacorp.com; SMTP",
            "SPF": "PASS (sender IP authorized)",
            "DKIM": "PASS (valid signature)",
            "DMARC": "PASS"
        },
        explanation: `
            <p><strong>AUDIT CONCLUSION: SECURE</strong></p>
            <p>This is a <strong>Legitimate Email</strong> from NovaCorp HR. Reasons to trust:</p>
            <ul>
                <li><strong>Sender Match</strong>: The email addresses match the official corporate root domain (<em>novacorp.com</em>).</li>
                <li><strong>Link Verification</strong>: The hyperlinked URL directs to a secure subdomain (<em>intranet.novacorp.com</em>) utilizing SSL/HTTPS.</li>
                <li><strong>Security Checks</strong>: Inspecting the headers shows SPF, DKIM, and DMARC all passed successfully.</li>
            </ul>
        `
    },
    {
        id: 3,
        subject: "Pending Invoice #99834 - Urgent payment required",
        from: "QuickBooks Invoice Delivery <billing@quickbooks-invoice-service.com>",
        date: "May 21, 2026 18:24:50",
        body: `
            <p>Dear Customer,</p>
            <p>Please find attached your bill for Invoice #99834 from Quick-Service Solutions. This invoice is past due by 5 days.</p>
            <p>To avoid administrative interest fees, please download and review the attached itemized bill and submit payment immediately.</p>
            
            <div class="email-attachment-box">
                <svg class="attachment-icon" viewBox="0 0 24 24" width="24" height="24">
                    <path fill="currentColor" d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20M11,15H13V17H11V15M11,10H13V13H11V10Z" />
                </svg>
                <div class="attachment-details">
                    <span class="attachment-name">invoice_99834.pdf.exe</span>
                    <span class="attachment-size">452 KB</span>
                </div>
            </div>
            
            <p>Thank you,<br>QuickBooks Billings Inc.</p>
        `,
        isPhish: true,
        headers: {
            "Return-Path": "<billing@mailer-daemon-bot.ru>",
            "Received": "from relay.botnet-node.ru (195.12.98.54) by mx.novacorp.com; SMTP",
            "SPF": "FAIL (sender domain quickbooks-invoice-service.com does not authorize 195.12.98.54)",
            "DKIM": "FAIL",
            "DMARC": "FAIL"
        },
        explanation: `
            <p><strong>THREAT MITIGATION: SUCCESS</strong></p>
            <p>This was a highly dangerous <strong>Malware Phishing Attack</strong>. Indicators:</p>
            <ul>
                <li><strong>Dangerous Double Extension</strong>: The attached file is labeled <em>invoice_99834.pdf.exe</em>. Windows and macOS sometimes hide known extensions, making it look like a PDF, but the true file type is <strong>.exe</strong> (an executable script that can install spyware or ransomware).</li>
                <li><strong>Header Domain Mismatch</strong>: The return path shows <em>billing@mailer-daemon-bot.ru</em> which contradicts the QuickBooks display text.</li>
                <li><strong>Mail Security Failure</strong>: SPF, DKIM, and DMARC all failed. The connection originated from a flagged IP in Russia.</li>
            </ul>
        `
    },
    {
        id: 4,
        subject: "Urgent wire transfer instruction",
        from: "Reginald Vance <ceo.rvance@gmail.com>",
        date: "May 22, 2026 11:04:15",
        body: `
            <p>Are you at your desk?</p>
            <p>I'm currently sitting in a closed board meeting with external audit teams, and I need you to initiate a wire transfer of $24,500 immediately to secure a cloud license renew discount for next quarter.</p>
            <p>Use vendor routing details: Account #88394420-1, Bank: Sentinel Trust.</p>
            <p>Treat this as high priority. Do not call my phone as I cannot talk, just reply here with the confirmation transaction log once completed.</p>
            <p>Thanks,<br>Reginald Vance, CEO</p>
        `,
        isPhish: true,
        headers: {
            "Return-Path": "<ceo.rvance@gmail.com>",
            "Received": "from mail-sor-f65.google.com (209.85.220.65) by mx.novacorp.com; SMTP",
            "SPF": "PASS (Google validates sender is ceo.rvance@gmail.com)",
            "DKIM": "PASS",
            "DMARC": "PASS (since it's a real Gmail domain)"
        },
        explanation: `
            <p><strong>THREAT MITIGATION: SUCCESS</strong></p>
            <p>This is a targeted **Spear Phishing** tactic known as **Business Email Compromise (BEC)**:</p>
            <ul>
                <li><strong>Gmail Impersonation</strong>: The attacker registered a free Gmail address (<em>ceo.rvance@gmail.com</em>) naming it after CEO Reginald Vance. Legitimate CEO messages will originate from NovaCorp's domain (<em>@novacorp.com</em>), never Gmail.</li>
                <li><strong>SPF Verification Trap</strong>: Here, SPF/DKIM checks passed! That's because the attacker sent the mail from a real, valid Google Mail account. Tech checks alone can't verify human identity.</li>
                <li><strong>Authority Coercion</strong>: The attacker uses the CEO's authority, creates high pressure, and demands bypassing standard wire protocol controls while instructing you not to call and verify. Always call the executive via official numbers to confirm wire requests!</li>
            </ul>
        `
    },
    {
        id: 5,
        subject: "Scheduled network maintenance window",
        from: "IT Service Desk <it.helpdesk@novacorp.com>",
        date: "May 22, 2026 17:00:00",
        body: `
            <p>Hi team,</p>
            <p>Please note that we have scheduled an emergency update on our internal routing gateways and VPN concentrator tomorrow morning between 02:00 and 04:00 UTC.</p>
            <p>During this timeframe, active connections to internal databases, development branches, and intranet dashboards may experience brief dropouts. No user actions or credentials verification checks are required from you during this maintenance.</p>
            <p>You can check the real-time status of this maintenance page on our network board:</p>
            <p style="margin: 15px 0;"><a data-href="https://intranet.novacorp.com/it/maintenance" href="#" class="email-link">intranet.novacorp.com/it/maintenance</a></p>
            <p>If you encounter unexpected post-maintenance connectivity issues, please open an internal ticket.</p>
            <p>Thank you,<br>NovaCorp IT Ops Desk</p>
        `,
        isPhish: false,
        headers: {
            "Return-Path": "<it.helpdesk@novacorp.com>",
            "Received": "from mail.novacorp.com (10.0.1.25) by mx.novacorp.com; SMTP",
            "SPF": "PASS (sender IP authorized)",
            "DKIM": "PASS (valid signature)",
            "DMARC": "PASS"
        },
        explanation: `
            <p><strong>AUDIT CONCLUSION: SECURE</strong></p>
            <p>This is a **Legitimate IT Announcement**. Key indicators:</p>
            <ul>
                <li><strong>Official Origin</strong>: The sender address matches the official corporate root domain (<em>novacorp.com</em>).</li>
                <li><strong>Safe Link Destination</strong>: The hyperlink correctly routes to the official intranet subdomain using SSL/HTTPS (<em>https://intranet.novacorp.com</em>).</li>
                <li><strong>Clean Headers</strong>: SPF, DKIM, and DMARC verification checks all report PASS.</li>
                <li><strong>No Urgency Coercion</strong>: The message states clearly that *no actions or credentials resets are required*, which contradicts typical phishing vectors.</li>
            </ul>
        `
    },
    {
        id: 6,
        subject: "Mark Jenkins shared 'Q3 Budget & Restructuring Plan.docx' with you",
        from: "NovaCorp Document Share <sharepoint@novacorp-secure-share.com>",
        date: "May 22, 2026 15:45:00",
        body: `
            <p><strong>NovaCorp SharePoint Online</strong></p>
            <p>Mark Jenkins (mjenkins@novacorp.com) has shared a confidential document with you from his workspace:</p>
            
            <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(0,240,255,0.15); padding: 15px; border-radius: 4px; margin: 15px 0; display: flex; align-items: center; gap: 15px;">
                <svg viewBox="0 0 24 24" width="32" height="32" class="text-cyan">
                    <path fill="currentColor" d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20M11,15H13V17H11V15M11,10H13V13H11V10Z" />
                </svg>
                <div>
                    <div style="font-weight: bold; font-size: 13px;">Q3 Budget & Restructuring Plan.docx</div>
                    <div style="font-size: 11px; color: var(--text-muted);">Confidential Corporate Strategy Document</div>
                </div>
            </div>
            
            <p>Please click the button below to verify your corporate identity and view the document:</p>
            <p style="margin: 20px 0;">
                <a data-href="http://novacorp.sharepoint-viewer.com/auth/login" href="#" class="email-link" style="display: inline-block; background: var(--cyan); color: var(--bg-dark); padding: 10px 20px; text-decoration: none; font-weight: bold; border-radius: 4px; font-family: var(--font-tech); font-size: 12px; letter-spacing: 1px;">VIEW SECURED DOCUMENT</a>
            </p>
            <p>This link will expire in 7 days.</p>
            <p>Microsoft SharePoint Server Audit Daemon</p>
        `,
        isPhish: true,
        headers: {
            "Return-Path": "<sharepoint-mailer@auth-cloud-portal.net>",
            "Received": "from mail-out.auth-cloud-portal.net (192.0.2.203) by mx.novacorp.com; SMTP",
            "SPF": "FAIL (sender domain novacorp-secure-share.com does not authorize 192.0.2.203)",
            "DKIM": "FAIL",
            "DMARC": "FAIL"
        },
        explanation: `
            <p><strong>THREAT MITIGATION: SUCCESS</strong></p>
            <p>This was a highly sophisticated **Credential Harvesting Attack**. Indicators:</p>
            <ul>
                <li><strong>Look-alike Domain</strong>: The email originates from <em>novacorp-secure-share.com</em>, which is registered by attackers to mimic official corporate platforms. Official SharePoint shares originate from <em>@sharepointonline.com</em> or official company domains.</li>
                <li><strong>Hyperlink Domain Mismatch</strong>: The "VIEW SECURED DOCUMENT" button directs to <em>http://novacorp.sharepoint-viewer.com/auth/login</em>. This looks like NovaCorp, but the root domain is actually <strong>sharepoint-viewer.com</strong>, a malicious site designed to copy the SharePoint login page and harvest credentials.</li>
                <li><strong>Header Security Audit Failure</strong>: SPF, DKIM, and DMARC all failed validation checks. The actual return path was <em>auth-cloud-portal.net</em>.</li>
            </ul>
        `
    }
];

let selectedEmailIndex = null;
let auditedEmails = {};
let phishingPoints = 0;

function initPhishingModule() {
    selectedEmailIndex = null;
    auditedEmails = {};
    phishingPoints = 0;
    
    document.getElementById('phishing-inbox-count').textContent = PhishingEmailsDB.length;
    renderEmailList();
    resetEmailReader();
}

function renderEmailList() {
    const listContainer = document.getElementById('phishing-email-list');
    listContainer.innerHTML = '';
    
    PhishingEmailsDB.forEach((email, index) => {
        const item = document.createElement('div');
        item.className = 'email-item';
        if (selectedEmailIndex === index) item.classList.add('active');
        if (!auditedEmails[email.id]) item.classList.add('unread');
        
        item.innerHTML = `
            <div class="email-item-hdr">
                <span class="email-item-from">${email.from.split('<')[0].trim()}</span>
                <span class="email-item-time">${email.date.split(' ')[1]}</span>
            </div>
            <div class="email-item-sub">${email.subject}</div>
            <div class="email-item-body-preview">${email.body.replace(/<[^>]*>/g, '').trim().substring(0, 50)}...</div>
        `;
        
        item.addEventListener('click', () => selectEmail(index));
        listContainer.appendChild(item);
    });
}

function resetEmailReader() {
    document.getElementById('phishing-reader-empty').classList.remove('hidden');
    document.getElementById('phishing-reader-content').classList.add('hidden');
    document.getElementById('email-headers-inspect').classList.add('hidden');
}

function selectEmail(index) {
    playSound('beep');
    selectedEmailIndex = index;
    
    // Rerender list to handle active highlighting and remove unread visual (simulate reading)
    renderEmailList();
    
    const email = PhishingEmailsDB[index];
    
    // Reveal reader UI
    document.getElementById('phishing-reader-empty').classList.add('hidden');
    const contentPanel = document.getElementById('phishing-reader-content');
    contentPanel.classList.remove('hidden');
    
    // Close headers panel if it was open
    document.getElementById('email-headers-inspect').classList.add('hidden');
    
    // Set field text
    document.getElementById('email-subject').textContent = email.subject;
    document.getElementById('email-from').textContent = email.from;
    document.getElementById('email-date').textContent = email.date;
    document.getElementById('email-body').innerHTML = email.body;
    
    // Enable/Disable Action buttons if already audited
    const trustBtn = document.getElementById('phish-trust-btn');
    const reportBtn = document.getElementById('phish-report-btn');
    
    if (auditedEmails[email.id]) {
        trustBtn.disabled = true;
        reportBtn.disabled = true;
        trustBtn.style.opacity = 0.5;
        reportBtn.style.opacity = 0.5;
    } else {
        trustBtn.disabled = false;
        reportBtn.disabled = false;
        trustBtn.style.opacity = 1;
        reportBtn.style.opacity = 1;
    }

    // Attach sender click header inspect
    const fromEl = document.getElementById('email-from');
    fromEl.onclick = () => {
        toggleHeadersPanel(email);
    };

    // Prevent default click actions on simulated body links and hook hovering caution
    const links = document.querySelectorAll('.email-body-content a');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            playSound('error');
            adjustIntegrity(-10);
            showFeedbackModal("LINK CLOCKED", false, `
                <p class="text-danger"><strong>WARNING: UNAUTHORIZED INTERNET ACTION</strong></p>
                <p>You clicked an interactive hyperlink in an unchecked email.</p>
                <p>In a real corporate environment, this could instantly trigger payload downloads, cross-site scripting (XSS), or send authentication cookies to attacker servers.</p>
                <p><strong>Check links using tooltips before clicking!</strong></p>
            `);
        });
    });
}

function toggleHeadersPanel(email) {
    playSound('beep');
    const headersPanel = document.getElementById('email-headers-inspect');
    const headersBody = document.getElementById('email-headers-body');
    
    if (headersPanel.classList.contains('hidden')) {
        headersPanel.classList.remove('hidden');
        
        let headerHtml = '';
        for (const [key, val] of Object.entries(email.headers)) {
            let colorClass = '';
            if (val.includes('FAIL')) colorClass = 'text-danger';
            else if (val.includes('PASS')) colorClass = 'text-success';
            
            headerHtml += `<p><strong>${key}:</strong> <span class="${colorClass}">${val}</span></p>`;
        }
        headersBody.innerHTML = headerHtml;
    } else {
        headersPanel.classList.add('hidden');
    }
}

function auditEmail(choiceIsPhish) {
    const email = PhishingEmailsDB[selectedEmailIndex];
    if (!email) return;
    
    auditedEmails[email.id] = true;
    
    const isCorrect = (choiceIsPhish === email.isPhish);
    let modalTitle = "";
    
    if (isCorrect) {
        phishingPoints += 150;
        modalTitle = "THREAT MITIGATED";
    } else {
        adjustIntegrity(-20);
        modalTitle = "ALERT: NETWORK INCIDENT";
    }
    
    // Re-render to disable buttons
    selectEmail(selectedEmailIndex);
    
    // Decrement unread inbox badge count
    const remainingUnaudited = PhishingEmailsDB.filter(e => !auditedEmails[e.id]).length;
    document.getElementById('phishing-inbox-count').textContent = remainingUnaudited;
    
    showFeedbackModal(modalTitle, isCorrect, email.explanation, () => {
        checkModuleCompletion();
    });
}

function checkModuleCompletion() {
    const allAudited = PhishingEmailsDB.every(e => auditedEmails[e.id]);
    if (allAudited) {
        completeModule('phishing', phishingPoints);
    }
}

// Bind clicks
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('close-header-btn').addEventListener('click', () => {
        document.getElementById('email-headers-inspect').classList.add('hidden');
        playSound('beep');
    });
    
    document.getElementById('phish-trust-btn').addEventListener('click', () => {
        auditEmail(false);
    });
    
    document.getElementById('phish-report-btn').addEventListener('click', () => {
        auditEmail(true);
    });
});
