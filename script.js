const STORAGE_KEY = "BOOKSHELF_APPS";
let books = [];

// ✅ Cek dukungan localStorage
function isStorageExist() {
  if (typeof Storage === "undefined") {
    alert("Browser tidak mendukung local storage");
    return false;
  }
  return true;
}

// ✅ Simpan ke localStorage
function saveData() {
  if (isStorageExist()) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    console.log("📦 Data disimpan:", books);
  }
}

// ✅ Load dari localStorage
function loadDataFromStorage() {
  const data = localStorage.getItem(STORAGE_KEY);
  console.log("📥 Data dari localStorage:", data);
  if (data) {
    books = JSON.parse(data);
  }
  renderBooks();
}

// ✅ Buat ID unik
function generateId() {
  return +new Date();
}

// ✅ Buat object buku
function generateBookObject(id, title, author, year, isComplete) {
  return { id, title, author, year, isComplete };
}

// ✅ Cari index buku
function findBookIndex(bookId) {
  return books.findIndex(book => book.id === bookId);
}

// ✅ Cari buku by ID
function findBook(bookId) {
  return books.find(book => book.id === bookId);
}

// ✅ Tambah buku
function addBook(title, author, year, isComplete) {
  const id = generateId();
  const bookObject = generateBookObject(id, title, author, year, isComplete);
  books.push(bookObject);
  console.log("➕ Buku ditambahkan:", bookObject);
  saveData();
  renderBooks();
}

// ✅ Hapus buku
function removeBook(bookId) {
  const bookIndex = findBookIndex(bookId);
  if (bookIndex === -1) return;
  books.splice(bookIndex, 1);
  console.log("🗑️ Buku dihapus, ID:", bookId);
  saveData();
  renderBooks();
}

// ✅ Toggle status (pindah rak)
function toggleBookStatus(bookId) {
  const book = findBook(bookId);
  if (!book) return;
  book.isComplete = !book.isComplete;
  console.log("🔄 Toggle status buku:", book);
  saveData();
  renderBooks();
}

// ✅ Edit buku
function editBook(bookId, newTitle, newAuthor, newYear) {
  const book = findBook(bookId);
  if (!book) return;
  book.title = newTitle;
  book.author = newAuthor;
  book.year = newYear;
  console.log("✏️ Buku diedit:", book);
  saveData();
  renderBooks();
}

// ✅ Render buku ke rak (support pencarian realtime)
function renderBooks(filterTitle = "") {
  const incompleteList = document.getElementById("incompleteBookList");
  const completeList = document.getElementById("completeBookList");

  if (!incompleteList || !completeList) {
    console.warn("⚠️ Elemen rak belum ada di DOM");
    return;
  }

  incompleteList.innerHTML = "";
  completeList.innerHTML = "";

  for (const book of books) {
    // Jika ada filter (pencarian), hanya tampilkan yang cocok
    if (filterTitle && !book.title.toLowerCase().includes(filterTitle.toLowerCase())) {
      continue;
    }

    const bookElement = document.createElement("div");
    bookElement.classList.add("book-item");
    bookElement.setAttribute("data-bookid", book.id);
    bookElement.setAttribute("data-testid", "bookItem");

    bookElement.innerHTML = `
      <h3 data-testid="bookItemTitle">${book.title}</h3>
      <p data-testid="bookItemAuthor">Penulis: ${book.author}</p>
      <p data-testid="bookItemYear">Tahun: ${book.year}</p>
      <div class="book-action"></div>
    `;

    const actionContainer = bookElement.querySelector(".book-action");

    // Tombol toggle selesai/belum selesai
    const toggleButton = document.createElement("button");
    toggleButton.setAttribute("data-testid", "bookItemIsCompleteButton");
    toggleButton.textContent = book.isComplete ? "Belum selesai dibaca" : "Selesai dibaca";
    toggleButton.addEventListener("click", () => toggleBookStatus(book.id));

    // Tombol hapus
    const deleteButton = document.createElement("button");
    deleteButton.setAttribute("data-testid", "bookItemDeleteButton");
    deleteButton.textContent = "Hapus Buku";
    deleteButton.addEventListener("click", () => removeBook(book.id));

    // Tombol edit
    const editButton = document.createElement("button");
    editButton.setAttribute("data-testid", "bookItemEditButton");
    editButton.textContent = "Edit Buku";
    editButton.addEventListener("click", () => {
      const newTitle = prompt("Masukkan judul baru:", book.title);
      const newAuthor = prompt("Masukkan penulis baru:", book.author);
      const newYear = prompt("Masukkan tahun baru:", book.year);

      if (newTitle && newAuthor && newYear && !isNaN(newYear)) {
        editBook(book.id, newTitle, newAuthor, Number(newYear));
      }
    });

    actionContainer.append(toggleButton, deleteButton, editButton);

    if (book.isComplete) {
      completeList.append(bookElement);
    } else {
      incompleteList.append(bookElement);
    }
  }
}

// ✅ Semua event listener dipasang setelah DOM siap
document.addEventListener("DOMContentLoaded", () => {
  if (isStorageExist()) {
    loadDataFromStorage();
  }

  // Handle submit form tambah buku
  const form = document.getElementById("bookForm");
  form.addEventListener("submit", function(event) {
    event.preventDefault();
    console.log("📑 Form disubmit");

    const title = document.getElementById("bookFormTitle").value;
    const author = document.getElementById("bookFormAuthor").value;
    const year = Number(document.getElementById("bookFormYear").value);
    const isComplete = document.getElementById("bookFormIsComplete").checked;

    addBook(title, author, year, isComplete);
    this.reset();

    // Reset label tombol kembali ke default
    document.querySelector("#bookFormSubmit span").textContent = "Belum selesai dibaca";
  });

  // Ganti label tombol submit jika checkbox berubah
  document.getElementById("bookFormIsComplete").addEventListener("change", function() {
    const span = document.querySelector("#bookFormSubmit span");
    span.textContent = this.checked ? "Selesai dibaca" : "Belum selesai dibaca";
  });

  // ✅ Handle form search (submit pencarian manual)
  const searchForm = document.getElementById("searchBook");
  const searchInput = document.getElementById("searchBookTitle");

  searchForm.addEventListener("submit", function(event) {
    event.preventDefault();
    renderBooks(searchInput.value);
  });

  // ✅ Pencarian live saat mengetik
  searchInput.addEventListener("keyup", function() {
    renderBooks(searchInput.value);
  });

  // ✅ Tambahkan tombol reset pencarian
  const resetBtn = document.createElement("button");
  resetBtn.textContent = "Reset";
  resetBtn.type = "button";
  resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    renderBooks(); // tampilkan semua lagi
  });
  searchForm.append(resetBtn);
});
