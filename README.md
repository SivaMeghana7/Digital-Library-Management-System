# 📚 Vignan Library Management System

A full-stack web application for managing the Vignan University Library — book browsing, borrowing, returns, and admin management.

---

## 🚀 Setup Instructions

### Prerequisites
- **Node.js** (v16 or higher) — [Download](https://nodejs.org)
- **MongoDB** (running locally or cloud) — [Download](https://www.mongodb.com/try/download/community)

### Step 1: Extract & Open
1. Extract the zip file to a folder
2. Open the folder in **Visual Studio Code**

### Step 2: Install Dependencies
Open the VS Code terminal (`Ctrl + ~`) and run:
```bash
npm install
```

### Step 3: Start MongoDB
Make sure MongoDB is running on your machine:
```bash
mongod
```
> If using MongoDB Atlas (cloud), update the connection string in `database.js`

### Step 4: Start the Server
```bash
node server.js
```
You should see:
```
💾  Connected to MongoDB database: vignan_library
🏛️  Vignan Library Server running on http://localhost:3000
```

### Step 5: Open in Browser
Go to: **http://localhost:3000**

---

## 🔑 Default Login Credentials

| Role    | Email               | Password  |
|---------|---------------------|-----------|
| Admin   | admin@vignan.ac.in  | admin123  |
| Student | (register new)      | (custom)  |

---

## 📁 Project Structure
```
vignan lib/
├── data/
│   ├── booksData.js        # Client-side book data (55+ books)
│   └── booksDatabase.json  # Server-side book seed data
├── db/
│   └── schema.sql          # MongoDB schema documentation
├── css/
│   └── styles.css          # Main stylesheet
├── js/
│   ├── utils.js            # Utility functions
│   ├── auth.js             # Authentication logic
│   ├── books.js            # Book rendering & search
│   ├── borrows.js          # Borrow/return (localStorage)
│   ├── dashboard.js        # Dashboard rendering
│   └── alerts.js           # Toast notifications
├── pages/
│   ├── browse.html         # Browse books page
│   ├── mybooks.html        # My borrowed books
│   └── borrows.html        # Admin borrows management
├── login.html              # Login page
├── register.html           # Registration page
├── dashboard.html          # Main dashboard
├── index.html              # Landing page
├── server.js               # Express server
├── database.js             # MongoDB connection
├── package.json            # Node.js dependencies
└── README.md               # This file
```

---

## 📖 Book Categories
The library includes **55+ books** across 8 genres:
- **Programming** — C, C++, Java, Python, Web Technologies
- **Manga** — One Piece, Naruto, Death Note, Attack on Titan, Dragon Ball, Demon Slayer, My Hero Academia, Jujutsu Kaisen
- **Fiction** — Great Gatsby, 1984, Harry Potter, The Alchemist, Pride & Prejudice
- **Comics** — Spider-Man, Batman, Watchmen, Maus, X-Men, Superman
- **Philosophy** — Plato, Marcus Aurelius, Nietzsche, Sun Tzu, Viktor Frankl
- **Self-Help** — Atomic Habits, 7 Habits, Deep Work
- **Science** — Stephen Hawking, Carl Sagan, Sapiens
- **History** — Guns/Germs/Steel, Anne Frank, India After Gandhi

---

## 🛠️ Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Client Storage**: localStorage / sessionStorage

---

## 👥 Team
Built for Vignan University · 2026
