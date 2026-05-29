/**
 * Vignan Library Management System - Borrows Module
 * Borrow/return management connected to MongoDB backend via API
 */

const Borrows = {
    /**
     * Get all borrows from API
     */
    async getAll() {
        try {
            const result = await Utils.api('/borrows');
            return result || [];
        } catch {
            return [];
        }
    },

    /**
     * Get borrows for a specific user
     */
    async getByUser(userId) {
        try {
            const result = await Utils.api(`/borrows/user/${userId}`);
            return result || [];
        } catch {
            return [];
        }
    },

    /**
     * Get active borrows
     */
    async getActive() {
        try {
            const result = await Utils.api('/borrows?status=active');
            return result || [];
        } catch {
            return [];
        }
    },

    /**
     * Return a book via API
     */
    async returnBook(borrowId) {
        try {
            const result = await Utils.api(`/borrows/${borrowId}/return`, { method: 'PUT' });
            return result || { success: false, message: 'Network error.' };
        } catch (error) {
            console.error('Return error:', error);
            return { success: false, message: 'Failed to return book.' };
        }
    },

    /**
     * Issue/borrow a book via API
     */
    async issueBook(userId, bookId) {
        try {
            const result = await Utils.api('/borrows', {
                method: 'POST',
                body: { userId, bookId }
            });
            return result || { success: false, message: 'Network error.' };
        } catch (error) {
            console.error('Borrow error:', error);
            return { success: false, message: 'Failed to borrow book.' };
        }
    },

    /**
     * Filter borrows via API
     */
    async filter(status = '', query = '') {
        try {
            const params = new URLSearchParams();
            if (status) params.append('status', status);
            if (query) params.append('search', query);
            const queryStr = params.toString();
            const result = await Utils.api(`/borrows${queryStr ? '?' + queryStr : ''}`);
            return result || [];
        } catch {
            return [];
        }
    },

    /**
     * Get stats from API
     */
    async getStats() {
        try {
            const result = await Utils.api('/borrows/stats');
            return result || { total: 0, active: 0, overdue: 0, dueSoon: 0, totalFine: 0 };
        } catch {
            return { total: 0, active: 0, overdue: 0, dueSoon: 0, totalFine: 0 };
        }
    }
};
