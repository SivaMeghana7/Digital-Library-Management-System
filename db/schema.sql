// ==========================================================
// Vignan Library Management System - MongoDB Schema & Setup
// ==========================================================
// This project uses MongoDB (not MySQL).
// Collections are created automatically by the server.
// Below is the schema documentation and manual setup commands.

// ======================== DATABASE ========================
// use vignan_library

// ======================== COLLECTIONS ========================

// ---------- users ----------
// {
//   id:          String (unique) - e.g. "ADM001", "STU_xxx"
//   name:        String (required)
//   email:       String (unique, required)
//   password:    String (bcrypt hashed, required)
//   role:        String - "admin" | "student"
//   department:  String
//   regNo:       String (unique)
//   phone:       String
//   blocked:     Boolean (default: false)
//   joinedDate:  Date (default: now)
// }

db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ regNo: 1 }, { unique: true });
db.users.createIndex({ id: 1 }, { unique: true });

// ---------- books ----------
// {
//   id:              String (unique) - e.g. "PROG_C01", "MANGA01"
//   title:           String (required)
//   author:          String (required)
//   category:        String - "Programming" | "Manga" | "Fiction" | "Comics" | "Philosophy" | "Self-Help" | "Science" | "History"
//   subject:         String
//   edition:         String
//   publisher:       String
//   year:            Number
//   pages:           Number
//   isbn:            String
//   rating:          Number (1-5)
//   totalCopies:     Number (default: 1)
//   availableCopies: Number (default: 1)
//   description:     String
//   cover:           String (emoji)
// }

db.books.createIndex({ id: 1 }, { unique: true });
db.books.createIndex({ category: 1 });
db.books.createIndex({ department: 1 });

// ---------- borrows ----------
// {
//   id:          String (unique) - e.g. "BRW_xxx"
//   userId:      String (references users.id)
//   userName:    String
//   userRegNo:   String
//   userDept:    String
//   bookId:      String (references books.id)
//   bookTitle:   String
//   bookAuthor:  String
//   category:    String
//   department:  String
//   issueDate:   Date
//   dueDate:     Date
//   returnDate:  Date | null
//   fine:        Number (default: 0)
//   status:      String - "active" | "returned"
// }

db.borrows.createIndex({ id: 1 }, { unique: true });
db.borrows.createIndex({ userId: 1 });
db.borrows.createIndex({ bookId: 1 });
db.borrows.createIndex({ status: 1 });
db.borrows.createIndex({ dueDate: 1 });

// ======================== SEED DATA ========================
// Default admin account (created automatically by server):
//   email:    admin@vignan.ac.in
//   password: admin123
//
// Books are seeded from data/booksDatabase.json on first run.
// See database.js for the full initialization logic.
