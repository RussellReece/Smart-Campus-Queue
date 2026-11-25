# Smart Campus

Responsive campus-service frontend for public queues, student appointments and letters, lecturer scheduling, and admin operations.

## Run locally

```sh
npm install
npm run dev
```

## Main routes

- `/` — Public home page
- `/queue/pmb`, `/queue/tu` — Join a service queue
- `/track-queue` — Track a queue ticket
- `/student/login`, `/student/dashboard` — Student portal
- `/lecturer/login`, `/lecturer/dashboard` — Lecturer portal
- `/admin/login`, `/admin/dashboard` — Admin portal
- Student booking, appointment, letter, and admin management pages are also available from their portal sidebars.

Demo credentials:

| Role | Email | Password |
| --- | --- | --- |
| Student | `student@smartcampus.test` | `student123` |
| Lecturer | `lecturer@smartcampus.test` | `lecturer123` |
| Admin | `admin@smartcampus.test` | `admin123` |

These are frontend-only demo accounts, not production authentication. Queue tickets, appointment requests, and letter requests are stored in browser local storage. The Axios client in `src/services/api.js` is ready to be connected to a backend.

## Checks

```sh
npm run lint
npm run build
```
