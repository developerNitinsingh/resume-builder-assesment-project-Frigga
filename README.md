# Resume Builder & ATS Optimizer

A full-stack MERN web application that enables job seekers to create, manage, and export clean, single-column ATS-friendly resumes while optimizing them against target Job Descriptions (JDs) using a deterministic keyword and structure scoring engine.

---

## 1. Problem Statement & Core Features

Many qualified candidates get filtered out by Applicant Tracking Systems (ATS) due to missing job-specific keywords, poorly structured multi-column templates, or unquantified experience bullets. This application solves that by combining a structured resume editor with real-time ATS scoring.

### Key Features

- **User Authentication & Authorization:** Secure JWT-based registration, login, password hashing (`bcryptjs`), and route protection ensuring users can only access and modify their own resumes.
- **Multi-Resume Management (CRUD):** Create, edit, update, and delete multiple tailored resumes from a centralized dashboard.
- **Split-Screen Live Editor & ATS Preview:** Real-time editing across Personal Info, Summary, Skills, Experience, Education, and Projects with an instant single-column preview.
- **Print-Ready PDF Export:** Custom `@media print` styling that strips navigation and editor controls to export a clean, single-page/multi-page PDF.
- **Deterministic ATS Resume Optimizer:** Compares resume content against any pasted Job Description to generate a **0–100% Match Score**, matched/missing keyword chips, and actionable improvement suggestions—without relying on external paid AI APIs.

---

## 2. Technologies Used

- **Frontend:** React.js (Vite), React Router DOM, Tailwind CSS, Axios, Lucide React
- **Backend:** Node.js, Express.js, Express Validator
- **Database:** MongoDB, Mongoose ODM
- **Authentication & Security:** JSON Web Tokens (JWT), bcryptjs, CORS, dotenv
- **AI Development Assistant:** Code0 VS Code Extension (`frigga.code0`)

---

## 3. Application Architecture

The application follows a decoupled client-server REST architecture:

```text
resume-builder-assesment-project-Frigga/
├── client/                     # React + Vite frontend
│   └── src/
│       ├── api/                # Axios instance with JWT request interceptor
│       ├── components/         # Navbar, ProtectedRoute, ResumePreview, Toast
│       ├── context/            # AuthContext for session & user state
│       └── pages/              # Login, Register, Dashboard, ResumeEditor, Optimizer
└── server/                     # Node.js + Express REST API
    └── src/
        ├── config/             # MongoDB connection setup
        ├── controllers/        # Route handlers (authController, resumeController)
        ├── middleware/         # JWT auth, request validation, error handling
        ├── models/             # Mongoose schemas (User, Resume)
        ├── routes/             # Express routers (/api/auth, /api/resumes)
        ├── utils/              # Deterministic ATS engine (atsAnalyzer.js)
        └── server.js           # Application entry point
```

### ATS Scoring Breakdown (100 Points Total)

The deterministic ATS analyzer (`server/src/utils/atsAnalyzer.js`) evaluates resumes across three weighted criteria:

1. **Job Description Keyword Coverage (60 pts):** Normalizes selected technology variants (e.g., `Node.js`/`NodeJS`, `React.js`/`React`), filters stop words, extracts listed technical skills and frequent terms, and measures resume coverage.
2. **Section Completeness (20 pts):** Awards 5 points each when Summary, Experience, Projects, and Skills have content.
3. **Action Verbs & Measurable Impact (20 pts):** Checks experience bullets for at least one verb from a built-in action-verb list (10 pts) and at least one digit (10 pts).

The score is a deterministic guide, not a guarantee of how a third-party ATS will rank an application.

---

## 4. API Endpoints

### Authentication (`/api/auth`)

- `POST /api/auth/register` — Register a new user and return a JWT token.
- `POST /api/auth/login` — Authenticate user credentials and return a JWT token.
- `GET /api/auth/me` — Retrieve the currently authenticated user profile _(Protected)_.

### Resumes & Optimizer (`/api/resumes`)

All endpoints below require `Authorization: Bearer <token>`:

- `POST /api/resumes` — Create a new resume.
- `GET /api/resumes` — List all resumes belonging to the logged-in user.
- `GET /api/resumes/:id` — Retrieve a single resume by ID (with ownership check).
- `PUT /api/resumes/:id` — Update editable resume fields.
- `DELETE /api/resumes/:id` — Delete a resume.
- `POST /api/resumes/:id/optimize` — Accepts `{ "jobDescription": "..." }`, calculates `matchScore`, `matchedKeywords`, `missingKeywords`, and `suggestions`, and updates `lastAtsScore` in MongoDB.

---

## 5. Setup & Installation Instructions

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB (local instance or MongoDB Atlas connection URI)
- Git

### Step 1: Clone the Repository

```sh
git clone https://github.com/developerNitinsingh/resume-builder-assesment-project-Frigga.git
cd resume-builder-assesment-project-Frigga
```

### Step 2: Configure & Start the Backend (`/server`)

```sh
cd server
npm install
```

Copy `.env.example` to `.env` in the `server` directory. For PowerShell, run `Copy-Item .env.example .env`; on macOS/Linux, run `cp .env.example .env`. Then edit `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/resume-builder
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Use your MongoDB Atlas connection URI for `MONGODB_URI` if you are not running MongoDB locally. Keep `.env` private and do not commit it.
For deployment, set `CLIENT_URL` to the deployed frontend's origin.

Start the Express server:

```sh
npm run dev
```

The API will run at `http://localhost:5000`.

### Step 3: Configure & Start the Frontend (`/client`)

Open a new terminal window:

```sh
cd client
npm install
```

Copy `.env.example` to `.env` (`Copy-Item .env.example .env` in PowerShell, or `cp .env.example .env` on macOS/Linux) if you want to configure the API URL explicitly. The local default is:

```env
VITE_API_URL=http://localhost:5000/api
```

Then start Vite:

```sh
npm run dev
```

The React client will run at `http://localhost:5173` and connect to the API at `http://localhost:5000/api`. Keep both development servers running while using the app.

For a deployed frontend, set `VITE_API_URL` to the backend URL ending in `/api` (for example, `https://your-api.onrender.com/api`) before building the client. The client pings the public `/api/health` endpoint on startup; if it takes longer than three seconds, it shows a cold-start banner until the request completes. API requests allow up to 65 seconds for free-tier wake-up.

---

## 6. Verification & Testing Workflows

### Browser Auth Verification

1. Open the Vite client (`http://localhost:5173`), choose **Create an account**, and register with a new email address and a password of at least 8 characters.
2. Confirm registration redirects to `/dashboard`. Refresh the page and verify a `200 OK` `/api/auth/me` request in the browser Network tab; the dashboard should remain accessible.
3. Click **Log out** and confirm redirection to `/login`; navigating directly to `/dashboard` afterward should also redirect to `/login`.

### Resume Editor Verification

1. Sign in, create a resume from the dashboard, and open **Experience** in the editor. Add at least two roles, add and remove bullet points, and confirm the live preview updates immediately while typing.
2. Save the resume, refresh `/editor/:id`, and confirm all entries persist in MongoDB.
3. Click **Download PDF** and confirm the print preview contains only the single-column resume sheet without the navigation bar or editor panel.

### ATS Optimizer Verification

1. From a resume card on the dashboard, click **Optimize for JD**. Submit an empty job description and confirm the UI displays the API's validation error cleanly instead of crashing.
2. Paste a target job description and click **Analyze**. Confirm the view renders the match score, matched and missing keyword chips, and improvement suggestions.
3. Return to `/dashboard` and verify that the resume card's ATS score badge reflects the newly saved `lastAtsScore`.

---

## 7. Short Demo

1. Register or sign in, then create a resume from the dashboard.
2. Add a professional summary, skills, experience, education, and projects in the editor; watch the single-column preview update as you edit.
3. Save the resume, then choose **Download PDF** to open the browser print dialog.
4. From the dashboard, choose **Optimize for JD**, paste a job description, and analyze it to see the score, matched and missing keywords, and suggestions.
5. Return to the dashboard to see the saved ATS score on the resume card.

---

## 8. AI Development Experience (Code0)

During development, I used the **Code0 VS Code Extension (`frigga.code0`)** iteratively: I described a feature or bug, used its implementation suggestions as a starting point, then reviewed and refined the changes against the existing code and tested the relevant behavior. I used it as a coding assistant, not as a substitute for reviewing or validating the application.

### Specific Development Tasks Completed with Code0

1. **Authentication and user-scoped resume APIs**
   - Used Code0 to implement JWT-based registration, login, protected routes, and resume CRUD that scopes records to the signed-in user.
   - Reviewed the API route and ownership checks, and exercised the authentication flow in the browser with mocked API responses.

2. **Deterministic ATS keyword and scoring engine**
   - Used Code0 to build and refine normalization, stop-word filtering, keyword extraction, weighted scoring, and actionable suggestions.
   - Ran analyzer smoke checks, including technology-name variants such as `Node.js`/`NodeJS` and `React.js`/`React`.

3. **React authentication and protected-page flow**
   - Used Code0 to implement the auth context, token-aware API requests, protected routes, and login/register forms.
   - Checked session restoration and logout/redirect behavior in the browser using mocked API responses.

4. **Resume editor, live preview, and print layout**
   - Used Code0 to implement editable resume sections, dynamic experience and bullet lists, and the synchronized preview.
   - Checked add/remove and save/reload flows with mocked API responses, and checked that print styling hides the editor controls.

5. **Optimizer workflow and error/loading feedback**
   - Used Code0 to add the optimizer page, score and keyword results, persisted score updates, and clearer API error and loading states.
   - Checked empty-description validation and the analysis-to-dashboard score flow; the browser UI flow used mocked API responses, while the API validation was checked separately.

---

## 9. Known Limitations

- **Single Resume Template:** Currently supports one single-column ATS-optimized layout; additional layout themes can be added in future iterations.
- **Keyword Matching Scope:** The deterministic ATS engine uses normalized token and phrase matching rather than semantic embeddings, so synonyms (e.g., _"Client-side"_ vs. _"Frontend"_) are not automatically equated unless explicitly listed.
- **Browser-Dependent PDF Margins:** PDF export relies on `window.print()`, meaning users should uncheck "Headers and footers" in their browser's print dialog for the cleanest output.
