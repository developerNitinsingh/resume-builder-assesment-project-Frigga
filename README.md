# Resume Builder & ATS Optimizer

## Resume API

Resume endpoints are mounted at `/api/resumes` and require
`Authorization: Bearer <token>` from the authentication API.

- `POST /api/resumes` creates a resume from the supplied resume fields.
- `GET /api/resumes` lists the authenticated user's resumes.
- `GET /api/resumes/:id` retrieves one of that user's resumes.
- `PUT /api/resumes/:id` updates editable resume fields.
- `DELETE /api/resumes/:id` deletes one of that user's resumes.
- `POST /api/resumes/:id/optimize` accepts `{ "jobDescription": "..." }`,
  returns `matchScore`, `matchedKeywords`, `missingKeywords`, and `suggestions`,
  and saves the score to `lastAtsScore`.

The deterministic ATS score combines job-description keyword coverage (60
points), completeness of the summary, experience, projects, and skills sections
(20 points), and action verbs and measurable results in experience bullets
(20 points). It does not call an external AI service.

## Client setup

Start the API with its MongoDB and JWT environment configured, then run the
client:

```sh
cd client
npm install
npm run dev
```

The client uses the API at `http://localhost:5000/api`.

### Browser auth verification

1. Open the Vite client, choose **Create an account**, and register with a new
   email address and a password of at least 8 characters.
2. Confirm registration redirects to `/dashboard`. Refresh that page and check
   the browser Network panel for a successful `/api/auth/me` request; the
   dashboard should remain available.
3. Choose **Log out** and confirm the app redirects to `/login`; opening
   `/dashboard` afterward should also redirect to `/login`.

### Resume editor verification

1. Sign in, create a resume from the dashboard, and open **Experience** in the
   editor. Add at least two roles, add and remove bullet points, and confirm the
   preview updates while editing.
2. Save the resume, refresh `/editor/:id`, and confirm the entries remain. The
   resume API and MongoDB must be running for this persistence check.
3. Choose **Download PDF** and confirm the print preview contains only the
   single-column resume sheet, without the navigation bar or editor panel.

### ATS optimizer verification

1. From a resume card, choose **Optimize for JD**. Submit an empty job
   description and confirm the page displays the API's validation message
   instead of an unhandled error.
2. Enter a job description and analyze it. Confirm the result shows a score,
   matched and missing keyword chips, and suggestions.
3. Return to the dashboard and confirm that resume's ATS badge reflects the
   saved score.
