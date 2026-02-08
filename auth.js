const auth = {
    async hashPIN(pin) {
        const encoder = new TextEncoder();
        const data = encoder.encode(pin);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    },

    async setPIN(pin) {
        const hashedPIN = await this.hashPIN(pin);
        await idb.put('auth', { id: 'user_pin', hash: hashedPIN });
    },

    async verifyPIN(pin) {
        const stored = await idb.get('auth', 'user_pin');
        if (!stored) return true; // No PIN set
        const hashedPIN = await this.hashPIN(pin);
        return hashedPIN === stored.hash;
    },

    async hasPIN() {
        const stored = await idb.get('auth', 'user_pin');
        return !!stored;
    },

    async removePIN() {
        await idb.delete('auth', 'user_pin');
    }
};

let failedAttempts = 0;
const MAX_ATTEMPTS = 5;
const LOCKOUT_TIME = 30000; // 30 seconds

async function handleAuth() {
    const overlay = document.getElementById('auth-overlay');
    const pinInput = document.getElementById('pin-input');
    const authMessage = document.getElementById('auth-message');
    const authSubmit = document.getElementById('auth-submit');

    const hasPin = await auth.hasPIN();
    if (!hasPin) {
        overlay.classList.add('hidden');
        return;
    }

    overlay.classList.remove('hidden');

    authSubmit.onclick = async () => {
        if (failedAttempts >= MAX_ATTEMPTS) {
            authMessage.textContent = 'Too many attempts. Try again later.';
            return;
        }

        const pin = pinInput.value;
        const isValid = await auth.verifyPIN(pin);

        if (isValid) {
            overlay.classList.add('hidden');
            pinInput.value = '';
            failedAttempts = 0;
            // Initialize app after successful auth
            if (window.initApp) window.initApp();
        } else {
            failedAttempts++;
            pinInput.value = '';
            if (failedAttempts >= MAX_ATTEMPTS) {
                authMessage.textContent = 'Locked out for 30s';
                authSubmit.disabled = true;
                setTimeout(() => {
                    failedAttempts = 0;
                    authSubmit.disabled = false;
                    authMessage.textContent = 'Enter your PIN to unlock';
                }, LOCKOUT_TIME);
            } else {
                authMessage.textContent = `Incorrect PIN. ${MAX_ATTEMPTS - failedAttempts} attempts left.`;
            }
        }
    };
}
