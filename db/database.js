/**
 * Vignan Library Management System - Database Module
 * MongoDB connection and data seeding
 */

const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const booksData = require('../data/booksDatabase.json');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.MONGO_DB || 'vignan_library';

let client;
let db;

async function connectMongo() {
    if (!client) {
        client = new MongoClient(MONGO_URI);
        await client.connect();
        db = client.db(DB_NAME);
    }
    return db;
}

function getDb() {
    if (!db) {
        throw new Error('MongoDB not initialized. Call initDatabase() before using the database.');
    }
    return db;
}

async function ensureIndexes() {
    const users = db.collection('users');
    await users.createIndex({ email: 1 }, { unique: true });
    await users.createIndex({ regNo: 1 }, { unique: true });
    await users.createIndex({ id: 1 }, { unique: true });

    const books = db.collection('books');
    await books.createIndex({ id: 1 }, { unique: true });
    await books.createIndex({ department: 1 });
    await books.createIndex({ category: 1 });

    const borrows = db.collection('borrows');
    await borrows.createIndex({ id: 1 }, { unique: true });
    await borrows.createIndex({ userId: 1 });
    await borrows.createIndex({ bookId: 1 });
    await borrows.createIndex({ status: 1 });
    await borrows.createIndex({ dueDate: 1 });
}

async function seedAdmin() {
    const users = db.collection('users');
    const count = await users.countDocuments();
    if (count === 0) {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await users.insertOne({
            id: 'ADM001',
            name: 'Library Admin',
            email: 'admin@vignan.ac.in',
            password: hashedPassword,
            role: 'admin',
            department: 'Library',
            regNo: 'ADMIN001',
            phone: '9876543210',
            blocked: false,
            joinedDate: new Date()
        });
        console.log('✅ Default admin account created (admin@vignan.ac.in / admin123)');
    }
}

async function seedBooks() {
    const books = db.collection('books');
    const count = await books.countDocuments();
    if (count === 0) {
        const seedDocs = booksData.map(book => ({
            ...book,
            totalCopies: Number(book.totalCopies),
            availableCopies: Number(book.availableCopies)
        }));
        await books.insertMany(seedDocs);
        console.log(`✅ Seeded ${booksData.length} books into database`);
    }
}

async function initDatabase() {
    try {
        await connectMongo();
        await ensureIndexes();
        await seedAdmin();
        await seedBooks();
        console.log(`✅ MongoDB connected to ${DB_NAME}`);
    } catch (error) {
        console.error('❌ Database initialization error:', error.message);
        process.exit(1);
    }
}

module.exports = { getDb, initDatabase };
