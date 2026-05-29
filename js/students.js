/**
 * Vignan Library Management System - Students Module
 * Student management for admin panel (connected to MySQL backend)
 */

const Students = {
    /**
     * Get all students from API
     */
    async getAll() {
        return await Utils.api('/students') || [];
    },

    /**
     * Search students via API
     */
    async search(query = '') {
        const params = query ? `?search=${encodeURIComponent(query)}` : '';
        return await Utils.api(`/students${params}`) || [];
    },

    /**
     * Get student by ID
     */
    async getById(id) {
        const students = await this.getAll();
        return students.find(s => s.id === id) || null;
    },

    /**
     * Block/unblock student via API
     */
    async toggleBlock(studentId) {
        return await Utils.api(`/students/${studentId}/block`, { method: 'PUT' }) || { success: false, message: 'Network error.' };
    },

    /**
     * Get student borrow history
     */
    async getHistory(studentId) {
        return await Utils.api(`/borrows/user/${studentId}`) || [];
    },

    /**
     * Get student stats
     */
    async getStudentStats(studentId) {
        return await Utils.api(`/students/${studentId}/stats`) || { totalBorrowed: 0, active: 0, overdue: 0, totalFine: 0 };
    }
};
