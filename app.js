// ===== Shared code for all pages =====
// There is no real backend: data is saved in the browser (localStorage).

const FINE_PER_DAY = 0.5; // fine for each overdue day
const LOAN_DAYS = 14;     // loan period
const MAX_LOANS = 3;      // max books a member can have at once

// ----- Date helpers -----
function today() {
  return new Date().toISOString().slice(0, 10);
}
function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

// ----- Storage helpers -----
function load(key, defaultValue) {
  const saved = localStorage.getItem(key);
  if (saved) return JSON.parse(saved);
  localStorage.setItem(key, JSON.stringify(defaultValue));
  return defaultValue;
}
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ----- Starting data (used only the first time) -----
const DEFAULT_BOOKS = [
  { id: 1, title: "Clean Code", author: "Robert C. Martin", category: "Programming", total: 3, available: 3 },
  { id: 2, title: "Database System Concepts", author: "Abraham Silberschatz", category: "Databases", total: 2, available: 1 },
  { id: 3, title: "Introduction to Algorithms", author: "Thomas Cormen", category: "Algorithms", total: 2, available: 2 },
  { id: 4, title: "The Pragmatic Programmer", author: "Andrew Hunt", category: "Programming", total: 1, available: 1 },
  { id: 5, title: "Pride and Prejudice", author: "Jane Austen", category: "Novels", total: 2, available: 2 },
  { id: 6, title: "A Brief History of Time", author: "Stephen Hawking", category: "Science", total: 1, available: 0 },
  { id: 7, title: "Systems Analysis and Design", author: "Kenneth Kendall", category: "Information Systems", total: 3, available: 3 }
];

const DEFAULT_LOANS = [
  // Sara has an overdue book (to show fines)
  { id: 1, bookId: 2, member: "Sara", status: "borrowed", requestDate: addDays(-21), borrowDate: addDays(-20), dueDate: addDays(-6), returnDate: null },
  { id: 2, bookId: 6, member: "Omar", status: "borrowed", requestDate: addDays(-4), borrowDate: addDays(-3), dueDate: addDays(11), returnDate: null }
];

function getBooks() { return load("books", DEFAULT_BOOKS); }
function saveBooks(books) { save("books", books); }
function getLoans() { return load("loans", DEFAULT_LOANS); }
function saveLoans(loans) { save("loans", loans); }
function getMembers() { return load("members", ["Sara", "Omar"]); }

function findBook(id) {
  return getBooks().find(b => b.id === Number(id));
}
function bookTitle(id) {
  const book = findBook(id);
  return book ? book.title : "(deleted book)";
}

// ----- Fines: 0.5 per day after the due date -----
function overdueDays(loan) {
  if (!loan.dueDate) return 0;
  const end = loan.returnDate || today();
  const days = Math.floor((new Date(end) - new Date(loan.dueDate)) / 86400000);
  return days > 0 ? days : 0;
}
function fineFor(loan) {
  return overdueDays(loan) * FINE_PER_DAY;
}

// ----- Login / logout -----
function getUser() {
  const saved = localStorage.getItem("user");
  return saved ? JSON.parse(saved) : null;
}
function login(name, role) {
  save("user", { name: name, role: role });
  if (role === "member") {
    const members = getMembers();
    if (!members.includes(name)) {
      members.push(name);
      save("members", members);
    }
  }
}
function logout() {
  localStorage.removeItem("user");
  location.href = "index.html";
}
// Send the visitor to the home page if they are not logged in with the right role
function requireRole(role) {
  const user = getUser();
  if (!user || user.role !== role) {
    alert("Please log in as a " + role + " first.");
    location.href = "index.html";
  }
}

// ----- Navigation bar (same on every page) -----
function renderNav() {
  const user = getUser();
  let links = '<a href="index.html">Home</a><a href="catalog.html">Book Catalog</a>';
  if (user && user.role === "member") {
    links += '<a href="member.html">My Dashboard</a>';
    links += '<a href="history.html">Borrowing History</a>';
    links += '<a href="return.html">Return Book</a>';
  }
  if (user && user.role === "librarian") {
    links += '<a href="librarian.html">Librarian Dashboard</a>';
  }
  if (user) {
    links += '<a href="#" onclick="logout()">Logout (' + user.name + ')</a>';
  }
  document.getElementById("nav").innerHTML = links;
}

function statusBadge(status) {
  return '<span class="badge ' + status + '">' + status + "</span>";
}
