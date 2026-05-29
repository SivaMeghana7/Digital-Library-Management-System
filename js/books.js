/**
 * Vignan Library Management System - Books Module
 */

const Books = {
  booksCache: [],
  useLocalDb: true,

  async init() {
    console.log('📚 Books.init() - Loading books...');

    try {
      // Try API first (MongoDB)
      const apiBooks = await Utils.api('/books');
      if (apiBooks && Array.isArray(apiBooks) && apiBooks.length > 0) {
        this.booksCache = apiBooks;
        this.useLocalDb = false;
        console.log('✓ Loaded', this.booksCache.length, 'books from API');
        return;
      }
    } catch (error) {
      console.warn('⚠️ API fetch failed, falling back to local data:', error);
    }

    // Fallback to local booksDatabase
    try {
      if (typeof booksDatabase !== 'undefined' && Array.isArray(booksDatabase)) {
        this.booksCache = booksDatabase;
        this.useLocalDb = true;
        console.log('✓ Loaded', this.booksCache.length, 'books from local data');
      } else {
        console.warn('⚠️ booksDatabase not found');
        this.booksCache = [];
      }
    } catch (error) {
      console.error('❌ Error loading books:', error);
      this.booksCache = [];
    }
  },

  getAll() {
    return this.booksCache || [];
  },

  search(query = '', category = '', availability = '') {
    let results = this.getAll();

    if (category && category !== '') {
      results = results.filter(b => b.category === category);
    }

    if (query && query.trim() !== '') {
      const searchTerm = query.toLowerCase();
      results = results.filter(b =>
        (b.title && b.title.toLowerCase().includes(searchTerm)) ||
        (b.author && b.author.toLowerCase().includes(searchTerm)) ||
        (b.subject && b.subject.toLowerCase().includes(searchTerm)) ||
        (b.isbn && b.isbn.includes(searchTerm))
      );
    }

    if (availability === 'available') {
      results = results.filter(b => b.availableCopies > 0);
    } else if (availability === 'unavailable') {
      results = results.filter(b => b.availableCopies === 0);
    }

    return results;
  },

  getCategories() {
    const categories = [...new Set(this.getAll().map(b => b.category))].sort();
    return categories;
  },

  getById(id) {
    return this.getAll().find(b => b.id === id);
  },

  renderCard(book) {
    if (!book) return '';

    const isAvailable = book.availableCopies > 0;
    const availabilityText = isAvailable
      ? `${book.availableCopies}/${book.totalCopies} copies`
      : 'Not Available';

    return `
      <div class="book-card" onclick="Books.showDetail('${book.id}')">
        <div class="book-cover">
          <span>${book.cover || '📚'}</span>
          <div class="book-cover-overlay">
            <div class="book-cover-title">${this.escapeHtml(book.title)}</div>
          </div>
        </div>
        <div class="book-info">
          <div class="book-title" title="${this.escapeHtml(book.title)}">
            ${this.escapeHtml(book.title)}
          </div>
          <div class="book-author">
            ${this.escapeHtml(book.author)}
          </div>
          <div class="book-meta">
            <span class="book-category">${book.category}</span>
          </div>
          <div class="book-copies">${availabilityText}</div>
          <div class="book-availability ${isAvailable ? 'available' : 'unavailable'}">
            ${isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}
          </div>
          <div class="book-actions">
            <button class="btn btn-secondary" onclick="event.stopPropagation(); Books.showDetail('${book.id}')">View</button>
            ${isAvailable ? `<button class="btn btn-primary" onclick="event.stopPropagation(); BorrowActions.borrowBook('${book.id}')">Borrow</button>` : ''}
          </div>
        </div>
      </div>`;
  },

  async showDetail(bookId) {
    console.log('📖 Showing detail for book:', bookId);

    const book = this.getById(bookId);
    if (!book) {
      alert('❌ Book not found');
      return;
    }

    const isAvailable = book.availableCopies > 0;

    const modal = document.getElementById('bookModal');
    const modalContent = modal.querySelector('.modal-content');

    modalContent.innerHTML = `
      <button class="modal-close" onclick="Books.closeModal()">×</button>

      <div class="modal-body">
        <div class="modal-cover">${book.cover || '📚'}</div>

        <div class="modal-details">
          <h2>${this.escapeHtml(book.title)}</h2>
          <p class="author">by ${this.escapeHtml(book.author)}</p>

          <div class="modal-info">
            <div class="modal-info-item">
              <span class="modal-info-label">Category</span>
              <span class="modal-info-value">${book.category}</span>
            </div>
            <div class="modal-info-item">
              <span class="modal-info-label">Subject</span>
              <span class="modal-info-value">${book.subject || 'N/A'}</span>
            </div>
            <div class="modal-info-item">
              <span class="modal-info-label">Publisher</span>
              <span class="modal-info-value">${this.escapeHtml(book.publisher)}</span>
            </div>
            <div class="modal-info-item">
              <span class="modal-info-label">Edition</span>
              <span class="modal-info-value">${book.edition}</span>
            </div>
            <div class="modal-info-item">
              <span class="modal-info-label">Year</span>
              <span class="modal-info-value">${book.year}</span>
            </div>
            <div class="modal-info-item">
              <span class="modal-info-label">Pages</span>
              <span class="modal-info-value">${book.pages}</span>
            </div>
            <div class="modal-info-item">
              <span class="modal-info-label">ISBN</span>
              <span class="modal-info-value" style="font-family: monospace; font-size: 12px;">${book.isbn}</span>
            </div>
            <div class="modal-info-item">
              <span class="modal-info-label">Rating</span>
              <span class="modal-info-value">${'⭐'.repeat(Math.round(book.rating || 0))} ${book.rating}</span>
            </div>
          </div>

          <div class="modal-availability ${isAvailable ? '' : 'unavailable'}">
            <strong>${isAvailable ? '✓ Available' : '✕ Out of Stock'}</strong>
            <span>${book.availableCopies} of ${book.totalCopies} copies available</span>
          </div>

          <div class="modal-description">
            <h3>About This Book</h3>
            <p>${this.escapeHtml(book.description)}</p>
          </div>

          <div class="modal-actions">
            <button class="btn btn-secondary" onclick="Books.closeModal()" style="flex: 1;">Close</button>
            ${isAvailable ? `
              <button class="btn btn-primary" onclick="BorrowActions.borrowBook('${book.id}'); Books.closeModal();" style="flex: 1;">
                📚 Borrow Book
              </button>
            ` : ''}
          </div>
        </div>
      </div>`;

    modal.classList.add('active');
  },

  closeModal() {
    const modal = document.getElementById('bookModal');
    if (modal) {
      modal.classList.remove('active');
    }
  },

  async setupFilters() {
    console.log('⚙️ Setting up filters...');

    const categorySelect = document.getElementById('categoryFilter');
    if (categorySelect) {
      const categories = this.getCategories();
      categorySelect.innerHTML = '<option value="">All Genres</option>' +
        categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
      categorySelect.addEventListener('change', () => this.handleFiltersChange());
    }

    const searchBtn = document.getElementById('searchBtn');
    if (searchBtn) {
      searchBtn.addEventListener('click', () => this.handleFiltersChange());
    }

    const availabilityFilter = document.getElementById('availabilityFilter');
    if (availabilityFilter) {
      availabilityFilter.addEventListener('change', () => this.handleFiltersChange());
    }

    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') this.handleFiltersChange();
      });
    }

    console.log('✓ Filters setup complete');
  },

  handleFiltersChange() {
    const query = document.getElementById('searchInput')?.value || '';
    const category = document.getElementById('categoryFilter')?.value || '';
    const availability = document.getElementById('availabilityFilter')?.value || '';
    this.renderBooks(query, category, availability);
  },

  async renderBooks(query = '', category = '', availability = '') {
    const container = document.getElementById('booksContainer');
    if (!container) return;

    const books = this.search(query, category, availability);

    if (books.length === 0) {
      container.innerHTML = `
        <div class="no-results">
          <div class="no-results-icon">📚</div>
          <h3>No books found</h3>
          <p>Try adjusting your search filters</p>
        </div>`;
      return;
    }

    container.innerHTML = books.map(book => this.renderCard(book)).join('');
  },

  escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
};

/**
 * Borrow Actions - Connected to My Books via localStorage
 */
const BorrowActions = {
  async borrowBook(bookId) {
    console.log('📖 Borrowing book:', bookId);

    const user = Utils.getCurrentUser();
    if (!user) {
      alert('Please login to borrow books');
      window.location.href = '/login.html';
      return;
    }

    const book = Books.getById(bookId);
    if (!book) {
      alert('❌ Book not found');
      return;
    }

    if (book.availableCopies <= 0) {
      alert('❌ This book is currently out of stock');
      return;
    }

    try {
      const result = await Borrows.issueBook(user.id, bookId);
      if (result.success) {
        alert(`✓ ${result.message}\n\nDue Date: ${result.borrow ? result.borrow.dueDate : 'See My Books'}`);
        console.log('✓ Borrow successful:', result.borrow);

        // Refresh book data from API and re-render
        await Books.init();
        await Books.renderBooks();

        // Trigger event for My Books page
        window.dispatchEvent(new Event('bookBorrowed'));
      } else {
        alert('❌ ' + result.message);
      }
    } catch (error) {
      console.error('Error borrowing book:', error);
      alert('❌ Error: ' + error.message);
    }
  }
};