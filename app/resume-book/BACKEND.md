# Resume Book: backend hand-off and TODOs

The frontend is connected to the real backend (repo `ACSU-at-Cornell/website_backend`,
owned by a teammate). `lib/api.ts` maps its responses to the `Candidate` type.

## Configuration

Optional. By default the frontend uses the production backend
(`https://website-backend-six-iota.vercel.app`), like `getEmails` on the events page.
To point somewhere else, set this at build time in `.env` (git-ignored;
`.env.local` is not), then restart `npm run dev`:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_RESUME_BOOK_API_URL` | Base URL of the Resume Book API |

This is a public value. Never put secrets or API keys in it.

**Careful:** with the default, `npm run dev` talks to the real database, so a test
submission writes a real record. To test safely, set the variable to a dead URL
such as `http://localhost:3999` (submit fails, nothing is written).

The old mock mode (sample profiles, nothing sent) only runs if the URL is empty,
which can no longer happen, so `lib/sample-candidates.ts` is currently unused.

## Sign-in

Built, and runs entirely in the browser (`app/sign-in/sign-in-form.tsx`,
`lib/firebase-client.ts`). It uses Firebase Auth with Google sign-in, asks Google
for `hd: cornell.edu`, then `isCornellGoogleUser` requires a verified
`@cornell.edu` email from the `google.com` provider and signs out anyone else.
Step 1 of the add-resume page shows the signed-in state, links to
`/sign-in?returnTo=...` otherwise, and prefills name and email from the account.

The form requires sign-in: "Continue" is disabled while signed out, signing out
sends you back to step 1, and the email is read-only and taken from the account.

Still browser-only: the backend never receives the Firebase ID token, so it
cannot check that a submission came from a signed-in Cornell account.

## Endpoints

There is one shape, `Candidate` (`lib/types.ts`), for both a submission and a
directory entry.

**`POST {API}/api/resumes`**: `multipart/form-data` with `name`, `email`,
`year`, `major` (repeated), `minor` (repeated, optional), `college`, `skills`
(repeated), `website`, `github`, `linkedin`, `consent` (`"true"`; the form
requires it before submitting), `resume` (PDF, **max 700,000 bytes**). Returns
`201 {ok, id}`.

**`GET {API}/api/resumes?limit=&cursor=`**: `{ok, resumes[], nextCursor}`. The
frontend pages through `nextCursor` until it is null. `resume` is
`{name, contentType, data}` where `data` is the PDF as base64 text (stored inside
the Firestore document, hence the 700 KB cap). `lib/api.ts` turns it into a
`blob:` URL for the viewer.

No cookies are sent: the backend answers with `Access-Control-Allow-Origin: *`,
which browsers reject together with credentials.

**Graduation semester (`term`)** is not stored by the backend, so the form does
not ask for it. If the backend adds it, re-add it to the form, `Candidate` and
the cards.

## Server must enforce

- A verified login on submission, and an `@cornell.edu` email taken from that
  login, not from the form. Checks in the browser are not security.
- Every form rule again: PDF content and 700 KB limit, 5 to 10 skills, `https`
  links.
- CSRF protection on the submission.
- Only approved (enrollment-verified) profiles in `GET /api/resumes`.
- **Decide who may read `/api/resumes` and resume files.** The page itself is
  public, so without access control anyone can see student emails and resumes.
- The resume viewer embeds `resumeUrl` in an iframe, so that URL must allow
  framing from our site. "Download PDF" only forces a download if the file is
  same-origin or served with `Content-Disposition: attachment`.

## TODO

- [ ] Decide what the footer's "Donate / Support ACSU" button should link to
      (`app/components/custom/footer.tsx`). It still points to `/sponsors`,
      which now forwards to the Resume Book.
- [x] Connect the real endpoints (`/api/resumes`).
- [ ] Backend: filter `consent: false` records from GET if that ever matters.
- [ ] Events page (`app/events/page.tsx`) fails locally without
      `MAILGUN_ROUTE_API_URL` and `MAILGUN_ROUTE_API_KEY`. The backend's
      `GET /api/emails` no longer needs a key (latest backend commits), so the
      page probably only needs the URL. Put values in `.env` (ignored by git).
