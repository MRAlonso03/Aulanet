<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:1a1a2e,50:16213e,100:0f3460&height=180&section=header&text=AulaNet&fontSize=52&fontColor=ffffff&fontAlignY=40&desc=Academic+Management+System+for+Teachers+%7C+CUCEI+%E2%80%94+UdeG&descSize=15&descAlignY=62&descColor=e2b96f" />

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)

> A web-based academic management platform designed for teachers to manage groups, students, attendance, grades, and evidence — all in one place.

</div>

---

## 📱 Screenshots

| Dashboard | Add Group | Attendance | Grades |
|-----------|-----------|------------|--------|
| Overview of assigned groups and upcoming events | Create groups with schedule and dates | Real-time attendance tracking per student | Homework and exam scores per group |

---

## 🚀 About AulaNet

AulaNet is a classroom management system built for teachers at CUCEI, Universidad de Guadalajara. It simplifies the day-to-day academic workflow by centralizing group management, attendance tracking, grade recording, and evidence uploads in a single responsive web application.

**Key differentiators:**
- 🎓 Role-based access: Admin and Teacher roles with separate permissions
- 📋 Real-time attendance with present / absent / late statuses
- 📊 Integrated grade book for homework and exams
- 📁 Evidence uploads per student
- 📅 Academic calendar with upcoming events
- 📄 PDF report generation by group or student

---

## ✨ Features

- **Authentication** — Secure login with hashed passwords (bcrypt)
- **Group Management** — Create, edit, and delete academic groups with schedules
- **Student Management** — Add, edit, and remove students per group
- **Attendance Tracking** — Mark and update daily attendance with status indicators
- **Grades** — Record homework and exam scores per student
- **Evidence Upload** — Attach files and evidence per student
- **Reports** — Generate PDF academic reports by group or student
- **Calendar** — Visualize upcoming academic events

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React |
| Backend | Node.js + Express |
| Database | PostgreSQL |
| Auth & Security | bcrypt (password hashing) |
| API | REST |
| Report Generation | PDF export |

---

## ⚙️ Getting Started

### Prerequisites

- Node.js v18+
- PostgreSQL installed and running
- npm or yarn

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/MRAlonso03/Aulanet.git
cd Aulanet

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

### Database Setup

```sql
-- Create the database
CREATE DATABASE asistencias_db;
\c asistencias_db;

-- Run the SQL scripts in /database/schema.sql
```

### Environment Variables

Create a `.env` file in the backend folder:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=asistencias_db
DB_USER=your_user
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
PORT=3000
```

### Run the App

```bash
# Start backend
cd backend
npm start

# Start frontend (new terminal)
cd frontend
npm start
```

---

## 📁 Project Structure

```
Aulanet/
├── backend/
│   ├── routes/          # Express routes (users, groups, attendance, grades)
│   ├── controllers/     # Business logic
│   ├── models/          # Database models
│   ├── middleware/       # Auth middleware
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Dashboard, Groups, Attendance, Reports
│   │   └── App.js
└── database/
    └── schema.sql       # PostgreSQL table definitions
```

---

## 👥 Team — Constelación Pavo

| Name | Role |
|------|------|
| Angel Estefano Velasco Lozano | Developer |
| Gerardo Arturo Salcedo Jasso | Developer |
| Jose Ramon Diaz Arellano | Developer |
| **Luis Alonso España Gomez** | Developer |

*Software Engineering — CUCEI, Universidad de Guadalajara · Section D11*

---

## 👤 Author

**Alonso España**
[![GitHub](https://img.shields.io/badge/GitHub-MRAlonso03-181717?style=flat-square&logo=github)](https://github.com/MRAlonso03)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Alonso%20España-0077B5?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/luis-alonso-espa%C3%B1a-gomez-12baa1295/)

---

<div align="center">
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f3460,50:16213e,100:1a1a2e&height=100&section=footer"/>

*Built with ❤️ for teachers at CUCEI — Guadalajara, México*
</div>
