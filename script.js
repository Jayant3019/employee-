/* ==========================================================
   Employee Management System — script.js
   Handles: CRUD, Search/Filter/Sort, LocalStorage, Pagination,
   Dashboard stats, Dark Mode, Import/Export, Mobile nav
========================================================== */

const STORAGE_KEY = "ems_employees";
const ROWS_PER_PAGE = 5;

let employees = [];
let editingId = null;
let currentPage = 1;

/* ---------- DOM References ---------- */
const form = document.getElementById("employeeForm");
const tableBody = document.getElementById("employeeTableBody");
const noResults = document.getElementById("noResults");
const pagination = document.getElementById("pagination");
const searchInput = document.getElementById("searchInput");
const filterDepartment = document.getElementById("filterDepartment");
const sortBy = document.getElementById("sortBy");
const submitBtn = document.getElementById("submitBtn");
const formTitle = document.getElementById("formTitle");

/* ---------- Sample Data (used only if storage is empty) ---------- */
const sampleEmployees = [
  { id: 1, name: "Aditi Sharma", email: "aditi.sharma@example.com", department: "Engineering", position: "Frontend Developer", salary: 55000, photo: "" },
  { id: 2, name: "Rohan Mehta", email: "rohan.mehta@example.com", department: "Sales", position: "Sales Executive", salary: 38000, photo: "" },
  { id: 3, name: "Kavya Nair", email: "kavya.nair@example.com", department: "Human Resources", position: "HR Manager", salary: 62000, photo: "" },
  { id: 4, name: "Vikram Singh", email: "vikram.singh@example.com", department: "Finance", position: "Financial Analyst", salary: 48000, photo: "" },
];

/* ---------- Storage Helpers ---------- */
function loadEmployees() {
  const stored = localStorage.getItem(STORAGE_KEY);
  employees = stored ? JSON.parse(stored) : [...sampleEmployees];
  if (!stored) saveEmployees();
}

function saveEmployees() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
}

function nextId() {
  return employees.length ? Math.max(...employees.map(e => e.id)) + 1 : 1;
}

/* ---------- Validation ---------- */
function validateForm(data) {
  let valid = true;
  clearErrors();

  if (!data.name.trim()) { showError("nameError", "Name is required."); valid = false; }
  if (!/^\S+@\S+\.\S+$/.test(data.email)) { showError("emailError", "Enter a valid email."); valid = false; }
  if (!data.department) { showError("departmentError", "Select a department."); valid = false; }
  if (!data.position.trim()) { showError("positionError", "Position is required."); valid = false; }
  if (!data.salary || Number(data.salary) <= 0) { showError("salaryError", "Enter a valid salary."); valid = false; }

  // Duplicate email check (ignore the record being edited)
  const duplicate = employees.some(e => e.email.toLowerCase() === data.email.toLowerCase() && e.id !== editingId);
  if (duplicate) { showError("emailError", "This email is already registered."); valid = false; }

  return valid;
}

function showError(id, msg) { document.getElementById(id).textContent = msg; }
function clearErrors() {
  document.querySelectorAll(".error-msg").forEach(el => el.textContent = "");
}

/* ---------- CRUD ---------- */
function handleSubmit(e) {
  e.preventDefault();

  const data = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    department: document.getElementById("department").value,
    position: document.getElementById("position").value,
    salary: document.getElementById("salary").value,
  };

  if (!validateForm(data)) return;

  const photoFile = document.getElementById("photo").files[0];

  const finalize = (photoDataUrl) => {
    if (editingId) {
      const emp = employees.find(e => e.id === editingId);
      Object.assign(emp, data, { salary: Number(data.salary) });
      if (photoDataUrl) emp.photo = photoDataUrl;
      editingId = null;
      formTitle.textContent = "Employee Registration";
      submitBtn.textContent = "Add Employee";
    } else {
      employees.push({
        id: nextId(),
        ...data,
        salary: Number(data.salary),
        photo: photoDataUrl || "",
      });
    }
    saveEmployees();
    populateDepartmentFilter();
    render();
    form.reset();
  };

  if (photoFile) {
    const reader = new FileReader();
    reader.onload = () => finalize(reader.result);
    reader.readAsDataURL(photoFile);
  } else {
    finalize(null);
  }
}

function deleteEmployee(id) {
  if (!confirm("Delete this employee record?")) return;
  employees = employees.filter(e => e.id !== id);
  saveEmployees();
  populateDepartmentFilter();
  render();
}

function editEmployee(id) {
  const emp = employees.find(e => e.id === id);
  if (!emp) return;

  editingId = id;
  document.getElementById("name").value = emp.name;
  document.getElementById("email").value = emp.email;
  document.getElementById("department").value = emp.department;
  document.getElementById("position").value = emp.position;
  document.getElementById("salary").value = emp.salary;

  formTitle.textContent = "Edit Employee";
  submitBtn.textContent = "Update Employee";
  document.getElementById("registerSection").scrollIntoView({ behavior: "smooth" });
}

/* ---------- Filtering / Searching / Sorting ---------- */
function getFilteredEmployees() {
  const query = searchInput.value.trim().toLowerCase();
  const dept = filterDepartment.value;
  const sort = sortBy.value;

  let result = employees.filter(e => {
    const matchesSearch = e.name.toLowerCase().includes(query) || e.department.toLowerCase().includes(query);
    const matchesDept = !dept || e.department === dept;
    return matchesSearch && matchesDept;
  });

  if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "salary-asc") result.sort((a, b) => a.salary - b.salary);
  if (sort === "salary-desc") result.sort((a, b) => b.salary - a.salary);

  return result;
}

/* ---------- Rendering ---------- */
function render() {
  const filtered = getFilteredEmployees();
  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  currentPage = Math.min(currentPage, totalPages);

  const start = (currentPage - 1) * ROWS_PER_PAGE;
  const pageItems = filtered.slice(start, start + ROWS_PER_PAGE);

  tableBody.innerHTML = "";
  noResults.hidden = filtered.length !== 0;

  pageItems.forEach(emp => {
    const tr = document.createElement("tr");
    const initials = emp.name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();

    tr.innerHTML = `
      <td>${emp.id}</td>
      <td>${emp.photo
        ? `<img class="avatar" src="${emp.photo}" alt="${emp.name}" />`
        : `<span class="avatar">${initials}</span>`}</td>
      <td>${escapeHtml(emp.name)}</td>
      <td>${escapeHtml(emp.email)}</td>
      <td>${escapeHtml(emp.department)}</td>
      <td>${escapeHtml(emp.position)}</td>
      <td>₹${Number(emp.salary).toLocaleString("en-IN")}</td>
      <td>
        <button class="action-btn edit" title="Edit" data-id="${emp.id}">✏️</button>
        <button class="action-btn delete" title="Delete" data-id="${emp.id}">🗑️</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });

  renderPagination(totalPages);
  renderDashboard();
}

function renderPagination(totalPages) {
  pagination.innerHTML = "";
  if (totalPages <= 1) return;

  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    if (i === currentPage) btn.classList.add("active");
    btn.addEventListener("click", () => { currentPage = i; render(); });
    pagination.appendChild(btn);
  }
}

function renderDashboard() {
  document.getElementById("totalEmployees").textContent = employees.length;
  document.getElementById("totalDepartments").textContent = new Set(employees.map(e => e.department)).size;
  const avg = employees.length
    ? Math.round(employees.reduce((sum, e) => sum + Number(e.salary), 0) / employees.length)
    : 0;
  document.getElementById("avgSalary").textContent = `₹${avg.toLocaleString("en-IN")}`;
}

function populateDepartmentFilter() {
  const depts = [...new Set(employees.map(e => e.department))];
  const current = filterDepartment.value;
  filterDepartment.innerHTML = `<option value="">All Departments</option>` +
    depts.map(d => `<option value="${d}">${d}</option>`).join("");
  filterDepartment.value = current;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- Table Actions (event delegation) ---------- */
tableBody.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.classList.contains("edit")) editEmployee(id);
  if (btn.classList.contains("delete")) deleteEmployee(id);
});

/* ---------- Search / Filter / Sort Listeners ---------- */
searchInput.addEventListener("input", () => { currentPage = 1; render(); });
filterDepartment.addEventListener("change", () => { currentPage = 1; render(); });
sortBy.addEventListener("change", () => { currentPage = 1; render(); });

/* ---------- Export / Import ---------- */
document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(employees, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "employees.json";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("importFile").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (Array.isArray(imported)) {
        employees = imported;
        saveEmployees();
        populateDepartmentFilter();
        render();
      } else {
        alert("Invalid JSON format.");
      }
    } catch {
      alert("Could not parse the file.");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

/* ---------- Dark / Light Mode ---------- */
const themeToggle = document.getElementById("themeToggle");
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem("ems_theme", theme);
}
themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(current);
});

/* ---------- Mobile Nav Toggle ---------- */
document.getElementById("navToggle").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("open");
});
document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => document.getElementById("navLinks").classList.remove("open"));
});

/* ---------- Init ---------- */
function init() {
  document.getElementById("year").textContent = new Date().getFullYear();
  applyTheme(localStorage.getItem("ems_theme") || "light");
  loadEmployees();
  populateDepartmentFilter();
  render();
  form.addEventListener("submit", handleSubmit);
}

document.addEventListener("DOMContentLoaded", init);
