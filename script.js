const elements = {
    lengthSlider: document.getElementById('length-slider'),
    lengthVal: document.getElementById('length-val'),
    uppercaseCb: document.getElementById('uppercase'),
    lowercaseCb: document.getElementById('lowercase'),
    numbersCb: document.getElementById('numbers'),
    symbolsCb: document.getElementById('symbols'),
    generateBtn: document.getElementById('generate-btn'),
    passwordDisplay: document.getElementById('password-display'),
    copyBtn: document.getElementById('copy-btn'),
    strengthText: document.querySelector('.strength-text'),
    strengthBars: document.querySelectorAll('.bar')
};

const CHARSETS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-='
};

const STRENGTH_CONFIG = {
    veryWeak: { text: 'Weak', activeBars: 1, color: 'var(--danger)' },
    weak: { text: 'Weak', activeBars: 2, color: 'var(--danger)' },
    medium: { text: 'Medium', activeBars: 3, color: 'var(--warning)' },
    strong: { text: 'Strong', activeBars: 4, color: 'var(--primary)' },
    empty: { text: '', activeBars: 0, color: 'transparent' }
};

// Update length display when slider moves
elements.lengthSlider.addEventListener('input', () => {
    elements.lengthVal.textContent = elements.lengthSlider.value;
});

function getSelectedCharset() {
    let charset = '';
    if (elements.uppercaseCb.checked) charset += CHARSETS.uppercase;
    if (elements.lowercaseCb.checked) charset += CHARSETS.lowercase;
    if (elements.numbersCb.checked) charset += CHARSETS.numbers;
    if (elements.symbolsCb.checked) charset += CHARSETS.symbols;
    return charset;
}

function calculateCharacterTypes(password) {
    const regexList = [/[A-Z]/, /[a-z]/, /[0-9]/, /[^A-Za-z0-9]/];
    return regexList.reduce((count, regex) => count + (regex.test(password) ? 1 : 0), 0);
}

function determineStrength(password) {
    if (password.length === 0) return STRENGTH_CONFIG.empty;

    const charTypes = calculateCharacterTypes(password);

    if (password.length >= 14 && charTypes >= 3) {
        return STRENGTH_CONFIG.strong;
    } 
    if (password.length >= 10 && charTypes >= 2) {
        return STRENGTH_CONFIG.medium;
    }
    if (password.length >= 8 && charTypes >= 1) {
        return STRENGTH_CONFIG.weak;
    }
    return STRENGTH_CONFIG.veryWeak;
}

function updateStrengthUI(config) {
    elements.strengthText.textContent = config.text;
    elements.strengthText.style.color = config.color;

    elements.strengthBars.forEach((bar, index) => {
        const isActive = index < config.activeBars;
        bar.style.backgroundColor = isActive ? config.color : 'transparent';
        bar.style.borderColor = isActive ? config.color : 'var(--text-muted)';
    });
}

function generatePassword() {
    const charset = getSelectedCharset();

    if (charset === '') {
        elements.passwordDisplay.value = '';
        updateStrengthUI(STRENGTH_CONFIG.empty);
        return;
    }

    const length = parseInt(elements.lengthSlider.value, 10);
    const randomArray = new Uint32Array(length);
    window.crypto.getRandomValues(randomArray);

    let password = '';
    for (let i = 0; i < length; i++) {
        password += charset[randomArray[i] % charset.length];
    }

    elements.passwordDisplay.value = password;
    updateStrengthUI(determineStrength(password));
}

elements.generateBtn.addEventListener('click', generatePassword);

elements.copyBtn.addEventListener('click', async () => {
    const password = elements.passwordDisplay.value;
    if (!password) return;
    
    try {
        await navigator.clipboard.writeText(password);
        const originalContent = elements.copyBtn.innerHTML;
        elements.copyBtn.innerHTML = '<span style="font-size: 14px; font-weight: bold; color: var(--primary);">Copied!</span>';
        setTimeout(() => {
            elements.copyBtn.innerHTML = originalContent;
        }, 2000);
    } catch (err) {
        console.error('Failed to copy text: ', err);
    }
});

// Generate initial password on load
generatePassword();
