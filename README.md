# TalentFlow ATS — Applicant Tracking System

A production-ready Applicant Tracking System built with Next.js 15, MongoDB, and NextAuth.

## Tech Stack

| Layer        | Technology                              |
| ------------ | --------------------------------------- |
| Framework    | Next.js 15 (App Router)                 |
| Language     | TypeScript                              |
| Styling      | Tailwind CSS                            |
| Database     | MongoDB + Mongoose                      |
| Auth         | NextAuth v5 (Auth.js) + bcryptjs        |
| File Parsing | pdf-parse (PDF), mammoth (DOCX)         |

## Features

- 🔐 **Authentication** — Email/password login with bcrypt hashing, JWT sessions
- 🛡️ **Protected Routes** — Middleware-based route protection
- 📊 **Dashboard** — Live stats: total jobs, candidates, avg ATS score, recent applicants
- 💼 **Job Management** — Create, view, and delete job postings with required skills
- 📄 **Resume Upload** — Drag-and-drop PDF/DOCX upload (max 10MB)
- 🔍 **Resume Parsing** — Automatic text extraction from PDF and DOCX files
- 🎯 **ATS Scoring** — Skill-matching algorithm scores resumes 0–100%
- 👥 **Candidate Table** — Sortable by ATS score, filterable by job/status
- 🔄 **Status Tracking** — Update candidate pipeline status inline

## Project Structure

```
ats-system/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/   # NextAuth handler
│   │   ├── candidates/           # Candidates REST API
│   │   ├── jobs/                 # Jobs REST API
│   │   ├── upload/               # Resume upload endpoint
│   │   ├── uploads/[filename]/   # Serve uploaded files
│   │   └── seed/                 # Demo data seeder (dev only)
│   ├── dashboard/                # Dashboard page
│   ├── jobs/                     # Jobs list + detail pages
│   │   ├── new/                  # Create job form
│   │   └── [id]/                 # Job detail
│   ├── candidates/               # Candidates table
│   ├── upload-resume/            # Resume upload form
│   └── login/                    # Login page
├── actions/                      # Next.js Server Actions
│   ├── auth.ts
│   ├── jobs.ts
│   └── candidates.ts
├── components/
│   ├── layout/Sidebar.tsx        # Navigation sidebar
│   └── forms/                    # Interactive client components
├── lib/
│   ├── auth.ts                   # NextAuth config
│   └── db.ts                     # MongoDB connection
├── models/
│   ├── User.ts                   # User schema
│   ├── Job.ts                    # Job schema
│   └── Candidate.ts              # Candidate schema
├── utils/
│   ├── ats-scorer.ts             # ATS scoring algorithm
│   └── resume-parser.ts          # PDF/DOCX text extraction
├── types/
│   └── next-auth.d.ts            # Type augmentation
├── middleware.ts                 # Route protection middleware
└── uploads/                      # Uploaded resume files
```

## Quick Start

### 1. Prerequisites

- Node.js 18+
- MongoDB (local or [Atlas](https://www.mongodb.com/atlas))

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Required: MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/ats-system

# Required: Random secret (min 32 chars)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-key-change-in-production-min-32-chars

# Optional
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
```

> **Generate a secret:** `openssl rand -base64 32`

### 4. Start development server

```bash
npm run dev
```

### 5. Seed demo data

Visit `http://localhost:3000/api/seed` in your browser.

This creates:
- Demo account: `hr@demo.com` / `password123`
- 3 sample job postings

### 6. Login

Go to `http://localhost:3000/login` and sign in with the demo credentials.

## MongoDB Atlas Setup

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a database user with read/write permissions
3. Whitelist your IP address (or use `0.0.0.0/0` for development)
4. Copy the connection string and set as `MONGODB_URI`

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/ats-system?retryWrites=true&w=majority
```

## ATS Scoring Algorithm

```
score = (matchedSkills / totalRequiredSkills) × 100
```

The algorithm:
1. Normalizes both resume text and skill names (lowercase, strip special chars)
2. Checks for exact word-boundary matches
3. Handles multi-word skills (e.g., "Node.js", "Machine Learning")
4. Returns score 0–100 with matched/missing skill breakdown

**Score tiers:**
| Score | Label     |
| ----- | --------- |
| 80%+  | Excellent |
| 60%+  | Good      |
| 40%+  | Fair      |
| <40%  | Poor      |

## API Routes

| Method | Endpoint                      | Description               |
| ------ | ----------------------------- | ------------------------- |
| GET    | `/api/jobs`                   | List open jobs            |
| POST   | `/api/jobs`                   | Create a job              |
| DELETE | `/api/jobs/:id`               | Delete a job              |
| GET    | `/api/candidates`             | List candidates           |
| PATCH  | `/api/candidates/:id`         | Update candidate status   |
| DELETE | `/api/candidates/:id`         | Delete candidate          |
| POST   | `/api/upload`                 | Upload + parse resume     |
| GET    | `/api/uploads/:filename`      | Download resume file      |
| GET    | `/api/seed`                   | Seed demo data (dev only) |

## Security

- Passwords hashed with **bcrypt** (12 rounds)
- JWT sessions expire in **24 hours**
- All API routes require **authenticated session**
- File uploads validated for **type** (PDF/DOCX only) and **size** (10MB max)
- Path traversal prevented on file serving
- Seed endpoint blocked in **production**

## Production Deployment

```bash
npm run build
npm start
```

Set `NODE_ENV=production` and use a strong `NEXTAUTH_SECRET`.

For file uploads in production, consider replacing local disk storage with **AWS S3**, **Cloudflare R2**, or **Vercel Blob**.
