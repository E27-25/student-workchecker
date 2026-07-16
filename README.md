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

### 6. Check Queue (Seat Map)
Students who finish an assignment can call a TA to their seat — no login needed:
1. From the public dashboard, students open **Check Queue** (`/queue`).
2. They tap their seat on the 8×10 room map (seats 1–80), search their name in the roster, and confirm to join the FIFO queue.
3. Seat colors: free, 🟡 waiting, 🔵 being checked (pulsing). The page auto-refreshes every few seconds.
4. TAs manage the **Live Queue** panel on the Admin Dashboard:
   - 🔔 **Call** — mark that a TA is on the way (seat pulses blue for the student).
   - ✅ **Done** — finishes the check: the student's grade for the selected lab is saved as `COMPLETED` and the entry leaves the queue. Pick which lab "Done" writes to with the dropdown at the top of the panel (defaults to the newest lab).
   - ❌ **Remove** — kicks the entry without touching any grades.
   - **Clear Queue** — wipe all entries (e.g. at the end of a session); grades are untouched.
5. Students **cannot** remove themselves — only a TA can, so mistaken joins are fixed from the admin panel. One active entry per seat and per student is enforced.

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
