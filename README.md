# 🎓 Student WorkChecker - Applied ML

Welcome to the **Student WorkChecker**! This is a secure, real-time grading dashboard designed specifically for the TA team of the Applied ML course. It allows us to track, update, and export student lab progress effortlessly.

The application is fully mobile-responsive, meaning you can check labs right from your phone during class!

---

## 🌐 Live Access

- **Public Student Dashboard:** [https://webapp-tau-navy.vercel.app](https://webapp-tau-navy.vercel.app)
  - *Students can view their grades here without needing to log in.*
- **TA Admin Dashboard:** [https://webapp-tau-navy.vercel.app/login](https://webapp-tau-navy.vercel.app/login)
  - *Restricted access for TAs to manage labs and grades.*

---

## 🛠️ How to Use (For TAs)

### 1. Logging In
To manage grades, you must log in to the TA Admin Dashboard.
- **Username:** `admin`
- **Password:** *(Ask the head TA for the current password)*

### 2. Creating a Lab (Week)
When a new week begins, you need to create a new lab for tracking.
1. Log in to the Admin Dashboard.
2. Under **Create New Lab**, enter the name (e.g., `Week 1: K-Means Clustering`).
3. Click **Add Lab**. 
4. A new tab will instantly appear, and all students will be assigned a `PENDING` status for this lab.

### 3. Managing Labs (Rename / Delete)
- **Rename:** Click the ✏️ (pencil icon) next to the lab name, type the new name, and press Enter or click the green checkmark ✅.
- **Delete:** Click the 🗑️ (trash icon) to delete a lab. You will be prompted with a double-confirmation to prevent accidental data loss. *Warning: Deleting a lab deletes all associated student grades for that week permanently.*

### 4. Checking Labs
1. Select the relevant lab (week) from the tabs.
2. Use the **Search Bar** to quickly find a student by their **Student ID** or **Name**.
3. Click the student's status badge to cycle through the grades:
   - 🕒 `PENDING`
   - ✅ `COMPLETED`
   - ⚠️ `LATE`
   - ❌ `MISSED`
4. The database is updated instantly in the background!

### 5. Exporting Grades
At any time, you can click the **Export CSV** button at the top right of the Admin Dashboard to download a complete, up-to-date spreadsheet of all students and their grades for every lab.

---

## 💻 Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Database:** Vercel Postgres
- **ORM:** Prisma
- **Styling:** Vanilla CSS with custom Light/Dark Mode (Glassmorphism)
- **Authentication:** Custom JWT-based cookie session auth
- **Deployment:** Vercel

---

## 🔒 Security Notes
- The public dashboard is strictly read-only.
- All mutating actions (creating/deleting labs, updating grades) are protected by server-side session validation.
- The `bcryptjs` library is used to securely hash passwords.

*Built with ❤️ for the Applied ML TA Team.*
