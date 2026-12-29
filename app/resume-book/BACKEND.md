# Resume Book: backend hand-off and TODOs

The frontend is finished against placeholder endpoints. The shapes below are a
**proposal**. If the real API differs, change `lib/api.ts` (and `lib/types.ts`).

## Configuration

Set both at build time (static export), for example in `.env.local`:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_RESUME_BOOK_LOGIN_URL` | URL that starts Cornell NetID sign-in |
| `NEXT_PUBLIC_RESUME_BOOK_API_URL` | Base URL of the Resume Book API |

These are public values. Never put secrets or API keys in them.

| Setup | Sign-in and submit | Directory |
| --- | --- | --- |
| API URL and login URL set | Real | From API |
| Not set, `npm run dev` | Mock, nothing is sent | 12 fictional profiles, labelled |
| Not set, production build | Disabled | "No profiles yet" |

Setting only the API URL loads real candidates but does not enable live sign-in.

## Endpoints

**Sign-in.** The browser goes to `LOGIN_URL?returnTo=<URL of /resume-book/add-resume>`.
After SSO, set a session cookie and redirect to `returnTo`. Only allow
`returnTo` values on our own site.

**`GET {API}/session`**: `200 {"netid", "name", "email"}` or `401`.

**`POST {API}/submissions`**: `multipart/form-data` with `name`, `email`,
`year`, `term` (Fall, Winter, Spring or Summer), `major` (repeated), `minor` (repeated, optional), `college`, `skills` (repeated), `website`, `github`,
`linkedin`, `consent` (`"true"`; the form requires it before submitting), `resume` (PDF). Any 2xx means success.

**`GET {API}/candidates`**: `{"candidates": Candidate[]}` (see `lib/types.ts`).
`major` and `minor` are string arrays (double majors and minors are searched
and filtered individually). There is no photo, degree, seeking or highlight field.

All requests send cookies, so a different origin needs CORS with credentials and
a cookie that works cross-site.

## Server must enforce

- A verified NetID session on submission. Take netid and email from the session,
  not from the form. Disabled fields in the browser are not security.
- Every form rule again: PDF content and 5 MB limit, 5 to 10 skills, `https`
  links.
- CSRF protection on the submission.
- Only approved (enrollment-verified) profiles in `/candidates`.
- **Decide who may read `/candidates` and resume files.** The page itself is
  public, so without access control anyone can see student emails and resumes.
- The resume viewer embeds `resumeUrl` in an iframe, so that URL must allow
  framing from our site. "Download PDF" only forces a download if the file is
  same-origin or served with `Content-Disposition: attachment`.

## TODO

- [ ] Decide what the footer's "Donate / Support ACSU" button should link to
      (`app/components/custom/footer.tsx`). It still points to `/sponsors`,
      which now forwards to the Resume Book.
- [ ] Connect the real endpoints.
- [ ] Events page (`app/events/page.tsx`) fails locally without
      `MAILGUN_ROUTE_API_URL` and `MAILGUN_ROUTE_API_KEY`. Find out who owns it.
      Put the values in `.env` (ignored by git), never in a committed file.
