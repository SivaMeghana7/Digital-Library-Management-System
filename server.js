/**
 * Vignan Library Management System - Express API Server
 * Connects frontend to MongoDB database
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const path = require('path');
const { getDb, initDatabase } = require('./db/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const escapeRegex = (text) => text.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
const createSearchFilter = (search, fields) => {
    if (!search) return null;
    const regex = new RegExp(escapeRegex(search), 'i');
    return { $or: fields.map(field => ({ [field]: regex })) };
};

const getDateNDaysFromNow = (days) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + days);
    return date;
};

// ======================== AUTH ROUTES ========================

/**
 * POST /api/auth/register - Register new student
 */
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, department, regNo, phone } = req.body;
        const db = getDb();
        const users = db.collection('users');

        const existing = await users.findOne({ email });
        if (existing) {
            return res.json({ success: false, message: 'Email already registered!' });
        }

        const existingReg = await users.findOne({ regNo });
        if (existingReg) {
            return res.json({ success: false, message: 'Registration number already exists!' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const id = 'STU_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 5);

        await users.insertOne({
            id,
            name,
            email,
            password: hashedPassword,
            role: 'student',
            department,
            regNo,
            phone: phone || '',
            blocked: false,
            joinedDate: new Date()
        });

        res.json({ success: true, message: 'Registration successful! Please login.' });
    } catch (error) {
        console.error('Register error:', error);
        res.json({ success: false, message: 'Registration failed. Please try again.' });
    }
});

/**
 * POST /api/auth/login - Login user
 */
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const db = getDb();
        const users = db.collection('users');

        const user = await users.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: 'Invalid email or password!' });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.json({ success: false, message: 'Invalid email or password!' });
        }

        if (user.blocked) {
            return res.json({ success: false, message: 'Your account has been blocked. Contact the library administrator.' });
        }

        const { password: _, ...userWithoutPassword } = user;
        res.json({ success: true, message: 'Login successful!', user: userWithoutPassword });
    } catch (error) {
        console.error('Login error:', error);
        res.json({ success: false, message: 'Login failed. Please try again.' });
    }
});

// ======================== BOOKS ROUTES ========================

/**
 * GET /api/books - Get all books with optional filters
 */
app.get('/api/books', async (req, res) => {
    try {
        const db = getDb();
        const books = db.collection('books');
        const { search, department, category, availability } = req.query;
        const filter = {};

        const searchFilter = createSearchFilter(search, ['title', 'author', 'subject', 'id']);
        if (searchFilter) filter.$or = searchFilter.$or;
        if (department) filter.department = department;
        if (category) filter.category = category;
        if (availability === 'available') {
            filter.availableCopies = { $gt: 0 };
        } else if (availability === 'unavailable') {
            filter.availableCopies = 0;
        }

        const list = await books.find(filter).sort({ department: 1, category: 1, title: 1 }).toArray();
        res.json(list);
    } catch (error) {
        console.error('Get books error:', error);
        res.json([]);
    }
});

/**
 * GET /api/books/departments - Get unique departments
 */
app.get('/api/books/departments', async (req, res) => {
    try {
        const db = getDb();
        const books = db.collection('books');
        const departments = await books.distinct('department');
        res.json(departments.sort());
    } catch (error) {
        console.error('Get departments error:', error);
        res.json([]);
    }
});

/**
 * GET /api/books/categories - Get unique categories
 */
app.get('/api/books/categories', async (req, res) => {
    try {
        const db = getDb();
        const books = db.collection('books');
        const { department } = req.query;
        const filter = department ? { department } : {};
        const categories = await books.distinct('category', filter);
        res.json(categories.sort());
    } catch (error) {
        console.error('Get categories error:', error);
        res.json([]);
    }
});

/**
 * GET /api/books/:id - Get single book
 */
app.get('/api/books/:id', async (req, res) => {
    try {
        const db = getDb();
        const books = db.collection('books');
        const book = await books.findOne({ id: req.params.id });
        res.json(book || null);
    } catch (error) {
        console.error('Get book error:', error);
        res.json(null);
    }
});

/**
 * POST /api/books - Add new book (admin)
 */
app.post('/api/books', async (req, res) => {
    try {
        const db = getDb();
        const books = db.collection('books');
        const b = req.body;

        const existing = await books.findOne({ id: b.id });
        if (existing) {
            return res.json({ success: false, message: 'Book ID already exists!' });
        }

        await books.insertOne({
            id: b.id,
            title: b.title,
            author: b.author,
            department: b.department,
            category: b.category,
            subject: b.subject,
            edition: b.edition,
            publisher: b.publisher,
            totalCopies: Number(b.totalCopies),
            availableCopies: Number(b.availableCopies),
            description: b.description,
            cover: b.cover || '📘'
        });

        res.json({ success: true, message: 'Book added successfully!' });
    } catch (error) {
        console.error('Add book error:', error);
        res.json({ success: false, message: 'Failed to add book.' });
    }
});

/**
 * PUT /api/books/:id - Update book (admin)
 */
app.put('/api/books/:id', async (req, res) => {
    try {
        const db = getDb();
        const books = db.collection('books');
        const b = req.body;

        await books.updateOne(
            { id: req.params.id },
            {
                $set: {
                    title: b.title,
                    author: b.author,
                    department: b.department,
                    category: b.category,
                    subject: b.subject,
                    edition: b.edition,
                    publisher: b.publisher,
                    totalCopies: Number(b.totalCopies),
                    availableCopies: Number(b.availableCopies),
                    description: b.description,
                    cover: b.cover
                }
            }
        );

        res.json({ success: true, message: 'Book updated successfully!' });
    } catch (error) {
        console.error('Update book error:', error);
        res.json({ success: false, message: 'Failed to update book.' });
    }
});

/**
 * DELETE /api/books/:id - Delete book (admin)
 */
app.delete('/api/books/:id', async (req, res) => {
    try {
        const db = getDb();
        const books = db.collection('books');
        await books.deleteOne({ id: req.params.id });
        res.json({ success: true, message: 'Book deleted successfully!' });
    } catch (error) {
        console.error('Delete book error:', error);
        res.json({ success: false, message: 'Failed to delete book.' });
    }
});

// ======================== BORROWS ROUTES ========================

/**
 * GET /api/borrows - Get all borrows with optional filters
 */
app.get('/api/borrows', async (req, res) => {
    try {
        const db = getDb();
        const borrows = db.collection('borrows');
        const { status, search } = req.query;
        const filter = {};

        if (status === 'active') {
            filter.status = 'active';
        } else if (status === 'returned') {
            filter.status = 'returned';
        } else if (status === 'overdue') {
            filter.status = 'active';
            filter.dueDate = { $lt: new Date() };
        } else if (status === 'due-soon') {
            filter.status = 'active';
            filter.dueDate = { $gte: new Date(), $lte: getDateNDaysFromNow(5) };
        }

        const searchFilter = createSearchFilter(search, ['bookTitle', 'userName', 'userRegNo', 'bookId']);
        if (searchFilter) filter.$or = searchFilter.$or;

        const list = await borrows.find(filter).sort({ issueDate: -1 }).toArray();
        res.json(list);
    } catch (error) {
        console.error('Get borrows error:', error);
        res.json([]);
    }
});

/**
 * GET /api/borrows/user/:userId - Get borrows for a specific user
 */
app.get('/api/borrows/user/:userId', async (req, res) => {
    try {
        const db = getDb();
        const borrows = db.collection('borrows');
        const list = await borrows.find({ userId: req.params.userId }).sort({ issueDate: -1 }).toArray();
        res.json(list);
    } catch (error) {
        console.error('Get user borrows error:', error);
        res.json([]);
    }
});

/**
 * GET /api/borrows/stats - Get borrow statistics
 */
app.get('/api/borrows/stats', async (req, res) => {
    try {
        const db = getDb();
        const borrows = db.collection('borrows');

        const total = await borrows.countDocuments();
        const active = await borrows.countDocuments({ status: 'active' });
        const overdue = await borrows.countDocuments({ status: 'active', dueDate: { $lt: new Date() } });
        const dueSoon = await borrows.countDocuments({ status: 'active', dueDate: { $gte: new Date(), $lte: getDateNDaysFromNow(5) } });

        const fineResult = await borrows.aggregate([
            { $match: { status: 'returned' } },
            { $group: { _id: null, totalFine: { $sum: { $ifNull: ['$fine', 0] } } } }
        ]).toArray();
        const returnedFine = fineResult[0]?.totalFine || 0;

        const activeOverdue = await borrows.find({ status: 'active', dueDate: { $lt: new Date() } }).toArray();
        const activeFine = activeOverdue.reduce((sum, borrow) => {
            const daysLate = Math.ceil((new Date() - new Date(borrow.dueDate)) / (1000 * 60 * 60 * 24));
            return sum + (daysLate > 0 ? daysLate * 2 : 0);
        }, 0);

        res.json({
            total,
            active,
            overdue,
            dueSoon,
            totalFine: returnedFine + activeFine
        });
    } catch (error) {
        console.error('Borrows stats error:', error);
        res.json({ total: 0, active: 0, overdue: 0, dueSoon: 0, totalFine: 0 });
    }
});

/**
 * POST /api/borrows - Borrow a book
 */
app.post('/api/borrows', async (req, res) => {
    try {
        const { userId, bookId } = req.body;
        const db = getDb();
        const users = db.collection('users');
        const books = db.collection('books');
        const borrows = db.collection('borrows');

        const user = await users.findOne({ id: userId });
        if (!user) return res.json({ success: false, message: 'Student not found!' });
        if (user.blocked) return res.json({ success: false, message: 'Your account is blocked. Contact administrator.' });

        const book = await books.findOne({ id: bookId });
        if (!book) return res.json({ success: false, message: 'Book not found!' });
        if (book.availableCopies <= 0) return res.json({ success: false, message: 'This book is not available!' });

        const activeBorrows = await borrows.find({ userId, status: 'active' }).toArray();
        if (activeBorrows.length >= 3) return res.json({ success: false, message: 'You can borrow a maximum of 3 books at a time!' });
        if (activeBorrows.find(b => b.bookId === bookId)) return res.json({ success: false, message: 'You have already borrowed this book!' });

        const id = 'BRW_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 5);
        const issueDate = new Date();
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 30);

        await borrows.insertOne({
            id,
            userId: user.id,
            userName: user.name,
            userRegNo: user.regNo,
            userDept: user.department,
            bookId: book.id,
            bookTitle: book.title,
            bookAuthor: book.author,
            category: book.category,
            department: book.department,
            issueDate,
            dueDate,
            status: 'active',
            fine: 0
        });

        await books.updateOne({ id: bookId }, { $inc: { availableCopies: -1 } });

        const borrow = {
            id,
            userId: user.id,
            userName: user.name,
            userRegNo: user.regNo,
            bookId: book.id,
            bookTitle: book.title,
            bookAuthor: book.author,
            issueDate: issueDate.toISOString(),
            dueDate: dueDate.toISOString(),
            status: 'active',
            fine: 0
        };

        res.json({ success: true, message: `"${book.title}" borrowed successfully!`, borrow });
    } catch (error) {
        console.error('Borrow error:', error);
        res.json({ success: false, message: 'Failed to borrow book.' });
    }
});

/**
 * PUT /api/borrows/:id/return - Return a book
 */
app.put('/api/borrows/:id/return', async (req, res) => {
    try {
        const db = getDb();
        const borrows = db.collection('borrows');
        const books = db.collection('books');

        const borrow = await borrows.findOne({ id: req.params.id });
        if (!borrow) return res.json({ success: false, message: 'Borrow record not found!' });
        if (borrow.status === 'returned') return res.json({ success: false, message: 'Book already returned!' });

        const now = new Date();
        const dueDate = new Date(borrow.dueDate);
        let fine = 0;
        if (now > dueDate) {
            const overdueDays = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
            fine = overdueDays * 2;
        }

        await borrows.updateOne({ id: req.params.id }, { $set: { status: 'returned', returnDate: now, fine } });
        await books.updateOne({ id: borrow.bookId }, { $inc: { availableCopies: 1 } });

        const message = fine > 0
            ? `Book returned. Fine of ₹${fine.toFixed(2)} applied for late return.`
            : 'Book returned successfully!';

        res.json({ success: true, message, fine });
    } catch (error) {
        console.error('Return error:', error);
        res.json({ success: false, message: 'Failed to return book.' });
    }
});

// ======================== STUDENTS ROUTES ========================

/**
 * GET /api/students - Get all students
 */
app.get('/api/students', async (req, res) => {
    try {
        const db = getDb();
        const users = db.collection('users');
        const { search } = req.query;
        const filter = { role: 'student' };

        const searchFilter = createSearchFilter(search, ['name', 'regNo', 'email', 'department']);
        if (searchFilter) filter.$or = searchFilter.$or;

        const students = await users.find(filter, { projection: { password: 0 } }).sort({ joinedDate: -1 }).toArray();
        res.json(students);
    } catch (error) {
        console.error('Get students error:', error);
        res.json([]);
    }
});

/**
 * PUT /api/students/:id/block - Toggle block/unblock student
 */
app.put('/api/students/:id/block', async (req, res) => {
    try {
        const db = getDb();
        const users = db.collection('users');

        const user = await users.findOne({ id: req.params.id });
        if (!user) return res.json({ success: false, message: 'Student not found!' });

        const newBlocked = !user.blocked;
        await users.updateOne({ id: req.params.id }, { $set: { blocked: newBlocked } });

        res.json({
            success: true,
            message: newBlocked ? 'Student blocked successfully!' : 'Student unblocked!'
        });
    } catch (error) {
        console.error('Update student block status error:', error);
        res.json({ success: false, message: 'Failed to update student.' });
    }
});

/**
 * GET /api/students/:id/stats - Get student borrow stats
 */
app.get('/api/students/:id/stats', async (req, res) => {
    try {
        const db = getDb();
        const borrows = db.collection('borrows');

        const total = await borrows.countDocuments({ userId: req.params.id });
        const active = await borrows.countDocuments({ userId: req.params.id, status: 'active' });
        const overdue = await borrows.countDocuments({ userId: req.params.id, status: 'active', dueDate: { $lt: new Date() } });

        const fineResult = await borrows.aggregate([
            { $match: { userId: req.params.id } },
            { $group: { _id: null, totalFine: { $sum: { $ifNull: ['$fine', 0] } } } }
        ]).toArray();

        res.json({
            totalBorrowed: total,
            active,
            overdue,
            totalFine: fineResult[0]?.totalFine || 0
        });
    } catch (error) {
        console.error('Get student stats error:', error);
        res.json({ totalBorrowed: 0, active: 0, overdue: 0, totalFine: 0 });
    }
});

// ======================== DASHBOARD STATS ========================

/**
 * GET /api/dashboard/admin - Admin dashboard stats
 */
app.get('/api/dashboard/admin', async (req, res) => {
    try {
        const db = getDb();
        const books = db.collection('books');
        const users = db.collection('users');
        const borrows = db.collection('borrows');

        const totalBooks = await books.countDocuments();
        const totalStudents = await users.countDocuments({ role: 'student' });
        const activeBorrows = await borrows.countDocuments({ status: 'active' });
        const overdueBooks = await borrows.countDocuments({ status: 'active', dueDate: { $lt: new Date() } });

        const topCat = await borrows.aggregate([
            { $group: { _id: '$category', cnt: { $sum: 1 } } },
            { $sort: { cnt: -1 } },
            { $limit: 1 }
        ]).toArray();

        const recentBorrows = await borrows.find({}).sort({ issueDate: -1 }).limit(8).toArray();

        res.json({
            totalBooks,
            totalStudents,
            activeBorrows,
            overdueBooks,
            topCategory: topCat.length > 0 ? topCat[0]._id : 'N/A',
            recentBorrows
        });
    } catch (error) {
        console.error('Get admin dashboard error:', error);
        res.json({ totalBooks: 0, totalStudents: 0, activeBorrows: 0, overdueBooks: 0, topCategory: 'N/A', recentBorrows: [] });
    }
});

/**
 * GET /api/dashboard/student/:userId - Student dashboard stats
 */
app.get('/api/dashboard/student/:userId', async (req, res) => {
    try {
        const db = getDb();
        const borrows = db.collection('borrows');
        const userId = req.params.userId;

        const activeBorrows = await borrows.find({ userId, status: 'active' }).toArray();
        const allBorrows = await borrows.find({ userId }).sort({ issueDate: -1 }).limit(5).toArray();

        let dueSoon = 0;
        let overdueCount = 0;
        let totalFine = 0;
        const alerts = [];

        activeBorrows.forEach(b => {
            const now = new Date();
            const due = new Date(b.dueDate);
            const daysLeft = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
            if (daysLeft < 0) {
                overdueCount++;
                const fine = Math.abs(daysLeft) * 2;
                totalFine += fine;
                alerts.push({ type: 'overdue', message: `"${b.bookTitle}" is overdue by ${Math.abs(daysLeft)} days! Fine: ₹${fine.toFixed(2)}`, dueDate: b.dueDate });
            } else if (daysLeft <= 5) {
                dueSoon++;
                alerts.push({ type: 'due-soon', message: `"${b.bookTitle}" is due in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}. Return soon!`, dueDate: b.dueDate });
            }
        });

        res.json({
            borrowed: activeBorrows.length,
            dueSoon,
            overdue: overdueCount,
            totalFine,
            recentBorrows: allBorrows,
            alerts
        });
    } catch (error) {
        console.error('Get student dashboard error:', error);
        res.json({ borrowed: 0, dueSoon: 0, overdue: 0, totalFine: 0, recentBorrows: [], alerts: [] });
    }
});

// ======================== PAGE REDIRECTS ========================
// Redirect root-level page requests to /pages/ directory
app.get('/:page.html', (req, res, next) => {
    const page = req.params.page;
    const pagesInSubdir = ['mybooks', 'browse', 'manage-books', 'students', 'borrows', 'reports'];
    if (pagesInSubdir.includes(page)) {
        return res.redirect(`/pages/${page}.html`);
    }
    next();
});

// ======================== START SERVER ========================

async function startServer() {
    await initDatabase();
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`\n🏛️  Vignan Library Server running at http://localhost:${PORT}`);
        console.log(`📚  API available at http://localhost:${PORT}/api`);
        console.log(`💾  Connected to MongoDB database: vignan_library\n`);
    });
}

startServer();
