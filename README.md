# 🚀 Project Camp - MERN Stack Project

A full-stack project management app built with MongoDB, Express, React, and Node.js.

---

## 📁 Project Structure

```
Project_Management/          ← Your existing backend folder
├── src/
│   ├── controllers/
│   ├── db/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   └── utils/
├── public/images/
├── .env
├── package.json
└── src/app.js, src/index.js

client/                      ← New frontend folder (Vite + React)
├── src/
│   ├── api/
│   ├── components/
│   ├── context/
│   └── pages/
└── package.json
```

---

## ⚙️ Backend Setup

### 1. Copy backend files
Copy all files from `backend/` into your existing `Project_Management/` folder.

### 2. Install dependencies
```bash
cd Project_Management
npm install
```

### 3. Configure .env
Copy `.env.example` to `.env` and fill in:
```env
PORT=8000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/projectcamp

ACCESS_TOKEN_SECRET=any_random_long_string_here
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=another_random_long_string
REFRESH_TOKEN_EXPIRY=10d

CLIENT_URL=http://localhost:5173

# Get free SMTP from https://mailtrap.io (Dev Inboxes)
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=587
SMTP_USER=your_mailtrap_user
SMTP_PASS=your_mailtrap_pass

NODE_ENV=development
```

### 4. Create public/images folder
```bash
mkdir -p public/images
```

### 5. Run backend
```bash
npm run dev
```
Backend runs on: http://localhost:8000
Health check: http://localhost:8000/api/v1/healthcheck

---

## 🎨 Frontend Setup

### 1. Create client folder
```bash
# From your Project_Management directory:
mkdir client
cd client
```

### 2. Copy all files from `client/` folder here

### 3. Install dependencies
```bash
npm install
```

### 4. Run frontend
```bash
npm run dev
```
Frontend runs on: http://localhost:5173

---

## 🗄️ MongoDB Atlas Setup

1. Go to https://mongodb.com/atlas
2. Create a free cluster
3. Click **Connect** → **Connect your application**
4. Copy the URI and replace `<password>` with your DB password
5. Paste into `.env` as `MONGODB_URI`
6. In Atlas → Network Access → Add IP: `0.0.0.0/0` (allow all for dev)

---

## 📧 Email Setup (Mailtrap - Free)

1. Go to https://mailtrap.io and sign up
2. Go to **Email Testing** → **Inboxes** → your inbox
3. Click **Show Credentials** under SMTP Settings
4. Copy host, port, username, password to `.env`

> **Note:** Email verification is non-blocking - app works even without email setup.

---

## 🔑 Features

- ✅ JWT Authentication with refresh tokens
- ✅ Email verification
- ✅ Project CRUD with role-based access
- ✅ Kanban board (Todo / In Progress / Done)
- ✅ Task management with subtasks
- ✅ Team member management
- ✅ Project notes
- ✅ File attachments on tasks

## 🎭 User Roles

| Role | Can Do |
|------|--------|
| **Admin** | Everything — create/delete project, manage members, tasks, notes |
| **Project Admin** | Create/update/delete tasks and subtasks |
| **Member** | View tasks, mark subtasks complete |

---

## 🛠️ Tech Stack

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, Bcrypt, Nodemailer, Multer

**Frontend:** React 18, Vite, Tailwind CSS, Axios, React Router v6, React Hot Toast
