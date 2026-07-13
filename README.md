# Employee Management System

A responsive Employee Management System built with **HTML, CSS, and JavaScript** (no frameworks). It lets you register, view, search, filter, sort, edit, and delete employee records through a clean, interactive interface.

## Project Overview

This project was built to practice DOM manipulation, form validation, CRUD operations, responsive design, and local storage — following the phased milestones of the assignment brief.

## Technologies Used

- **HTML5** — semantic structure (`header`, `section`, `article`, `table`, `footer`)
- **CSS3** — Flexbox/Grid layout, CSS variables for theming, media queries for responsiveness
- **JavaScript (ES6)** — DOM manipulation, event delegation, array methods, LocalStorage API

## Features

- ✅ Employee registration form with field-level validation
- ✅ Dynamic employee table with photo/avatar, department, position, and salary
- ✅ Search by name or department (live filtering)
- ✅ Filter by department
- ✅ Sort by name or salary (asc/desc)
- ✅ Edit and delete employee records
- ✅ Pagination for large record sets
- ✅ Dashboard cards — total employees, total departments, average salary
- ✅ Data persistence with LocalStorage (records survive page refresh)
- ✅ Export / Import employee data as JSON
- ✅ Dark / Light mode toggle
- ✅ Fully responsive layout (desktop, tablet, mobile) with a collapsible mobile nav
- ✅ Optional profile photo upload per employee

## Folder Structure

```
Employee-Management-System/
│
├── index.html
├── style.css
├── script.js
├── README.md
├── images/
└── data/
```

## Installation & Setup

1. Download or clone this repository.
2. Open the project folder.
3. Open `index.html` directly in any modern browser (Chrome, Edge, Firefox).
   - No build step, server, or dependencies required.
4. (Optional) For live-reload during development, serve the folder with any static server, e.g.:
   ```
   npx serve .
   ```

## Screenshots

_Add your Desktop and Mobile screenshots here after testing the app in your browser._

- `images/desktop-view.png`
- `images/mobile-view.png`

## Future Improvements

- Backend integration (Node/Express + database) for multi-user persistence
- Authentication and role-based access (Admin/HR/Employee)
- Advanced pagination controls (page size selector, jump-to-page)
- Unit tests for validation and CRUD logic
- Drag-and-drop reordering of table columns

## Author

**Jayant Chauhan**
3rd Year CS Student

---

Built as part of an Employee Management System project assignment (Phases 1–6).
