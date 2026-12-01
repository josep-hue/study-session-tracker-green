# Study Session Tracker

I used the course Book List as the starting point for a directory of study sessions. Each session has a topic, course, date, duration, and status. Anyone can browse the list. The editor signs in to add, edit, or delete a session, and the app asks for confirmation before deletion.

## Run the app

1. Install Node.js 22 or newer and run `npm ci` in this folder.
2. Copy `.env.example` to `.env`. Set `MONGODB_URI` to your Atlas URI with `study_sessions` as the database name, and choose `ADMIN_USERNAME`.
3. Run `npm run admin:hash` and use the output to set `ADMIN_PASSWORD_HASH`. Generate a distinct `SESSION_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
4. Run `npm run seed` if you want three example sessions, then run `npm start`. Open http://localhost:3000.

The MongoDB settings are read by `config/index.js`. Keep `.env` private. For the hosted version set the same values as private environment variables and use `NODE_ENV=production`. Set `TRUST_PROXY_HOPS` to the web host's actual number of trusted proxy hops.

## Course code and attribution

| Source | How I used it |
|---|---|
| `CRUD Part-1(2).zip` | Adapted its Express setup, index router, Book model, Book List route, and indexed EJS rendering loop. Moved database actions from the example route into a controller. |
| `MongoDB(3).pptx` | Used its examples for Mongoose connection configuration, schemas, document creation, queries, and updates. The sample archive only implements reading, so the tracker adds its own create, update, and delete handlers. |
| `MEAN Stack Development` slides and `WebProject` archive | Used their route mounting, EJS rendering, and application structure as references. |
| Week 1–4 material, WebTutorial, and Connolly/Hoar Chapters 8–10 | Reviewed the HTML, CSS, JavaScript, responsive design, forms, events, and asynchronous programming topics. |
| Week 2 and Week 3 code, JavaScript archive, and Demo archive | Reviewed the form, semantic markup, responsive pages, and JavaScript practice examples. |

Editor sign-in, password hashing, CSRF protection, the shared views, and the custom CSS build on original work from the first Study Session Tracker draft. The custom CSS is in `public/css/style.css`. No external website snippets were copied. Framework dependencies are installed through npm and kept outside the application source. [Bootstrap 5.3 stylesheet source](https://getbootstrap.com/docs/5.3/getting-started/download/) is also credited in the shared header. The original Node.js password helper uses the built-in [Node.js Crypto API](https://nodejs.org/api/crypto.html).

The course code was adapted for the study-session collection. In the supplied Book List route, the Create, Update, and Delete sections are empty. The corresponding handlers, controls, and validation in this project are original additions. Most of `app.js` and the shared views are from the first tracker draft. The second version adds the course-style home router and the indexed list loop. The green palette is original CSS.

The first draft also selected dotenv, Helmet, express-rate-limit, express-session, and connect-mongo as npm dependencies. The ZIP lists them in package.json and the npm lockfile. Their installed source is outside the ZIP.


## Demo steps

Open the directory signed out. Sign in as the editor and create a session. Open its details, edit the duration and status, and verify that the updated values appear. Open the delete screen and cancel once, then return and confirm deletion. Sign out and verify that the directory remains public.

