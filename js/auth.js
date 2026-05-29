/**
 * Vignan Library Management System - Authentication Module
 * Handles login, register, session management (connected to MySQL backend)
 */

const Auth = {
    /**
     * Register a new student (via API)
     */
    async register(userData) {
        const result = await Utils.api('/auth/register', {
            method: 'POST',
            body: userData
        });
        return result || { success: false, message: 'Network error. Please try again.' };
    },

    /**
     * Login user (via API)
     */
    async login(email, password) {
        const result = await Utils.api('/auth/login', {
            method: 'POST',
            body: { email, password }
        });
        if (result && result.success) {
            Utils.setCurrentUser(result.user);
        }
        return result || { success: false, message: 'Network error. Please try again.' };
    },

    /**
     * Logout user
     */
    logout() {
        sessionStorage.removeItem('vignan_current_user');
        window.location.href = '/login.html';
    },

    /**
     * Get current user
     */
    getCurrentUser() {
        return Utils.getCurrentUser();
    },

    /**
     * Check if user is admin
     */
    isAdmin() {
        const user = this.getCurrentUser();
        return user && user.role === 'admin';
    }
};

/* ===== Login Page Logic ===== */
function initLoginPage() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        const result = await Auth.login(email, password);
        if (result.success) {
            Alerts.success(result.message);
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 800);
        } else {
            Alerts.error(result.message);
        }
    });
}

/* ===== Register Page Logic ===== */
function initRegisterPage() {
    const form = document.getElementById('registerForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        const department = document.getElementById('regDepartment').value;
        const regNo = document.getElementById('regRegNo').value.trim();
        const phone = document.getElementById('regPhone').value.trim();

        // Validations
        if (password !== confirmPassword) {
            Alerts.error('Passwords do not match!');
            return;
        }
        if (password.length < 6) {
            Alerts.error('Password must be at least 6 characters!');
            return;
        }

        const result = await Auth.register({ name, email, password, department, regNo, phone });
        if (result.success) {
            Alerts.success(result.message);
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1200);
        } else {
            Alerts.error(result.message);
        }
    });
}

/* ===== Toggle Password Visibility ===== */
function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
        input.type = 'text';
        btn.textContent = '🙈';
    } else {
        input.type = 'password';
        btn.textContent = '👁️';
    }
}
