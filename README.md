# Step & Repeat
Manages modern sneaker and footwear inventory, product descriptions, and pricing for online shoppers and footwear enthusiasts.

## Data model
| Field       | Type         | Notes                          |
|    ---      | ---          | ---                            |
| name        | text         | required, max 100 chars        |
| description | text         | product details, max 255 chars |
| price       | number       | positive value in RON          |
| category    | fixed values | Sport, Casual, Vara            |
| user        | relation     | the owner/admin of the item    |

Sample data used across all stages:
1. Pantofi sport, active, sport
2. Adidasi casual, active, casual
3. Sandale de vara, active, vara

## How to run
    cp .env.example .env && docker compose up -d  # MariaDB, port from .env
    cp backend/.env.example backend/.env         # same DB_* values as .env, plus your own JWT_SECRET
    cd backend && npm install && npm run dev    # terminal 1, port 3001
    cd frontend && npm install && npm run dev   # terminal 2, port 5173

The stage 1 mockup still opens directly from `index.html`.

## AI usage
| Tool    | Used for                                                   |
| ---     | ---                                                        |
| Claude Code | Stage 9: Express backend, validation, tests             |
| Claude  | Stage 11: JWT authentication, data ownership, tests         |
| Gemini  | Modern UI/UX design ideas and responsive CSS layout fixing.|

## Status
- [x] Stage 1: static mockup
- [x] Stage 2: data logic in JavaScript
- [x] Stage 3: Vite and React project
- [x] Stage 4: components rendered from data
- [x] Stage 5: local state and events
- [x] Stage 6: loading data from a mock API
- [x] Stage 7: form and validation
- [x] Stage 8: routing and detail page
- [x] Stage 9: own backend with Express
- [x] Stage 10: MariaDB and full CRUD
- [x] Stage 11: authentication with JWT
- [ ] Stage 12: Docker Compose

## Stage 2: data logic
Plain JavaScript, no DOM. `adidasi.js` holds the array and the functions
that read and change it. Results are printed in the browser console (F12).

## Stage 3: Vite and React project
The app now lives in `frontend/`, built with Vite. The data from stage 2
moved into the main component; the list is still printed raw.
## How to run
cd frontend
npm install
npm run dev
Then open the address printed in the terminal (http://localhost:5173).

## Stage 4: components
The list is rendered from the data, through two components:
- `ProductList` receives the whole array and renders one card per item
- `ProductCard` receives a single item through props and displays it
- Implemented almost all jsx and css components

## Stage 5: local state and events
The list lives in React state. Checking and deleting work from the page,
and the counters in the header follow automatically. A button in the
header switches between light and dark mode. Changes are lost on refresh,
which is what stage 6 and stage 10 fix.

## Stage 6: data from a mock API
The list is served by json-server from `db.json`. The app fetches it on load
and shows a loading state and an error state.
npm run api # terminal 1, http://localhost:3001
npm run dev # terminal 2, http://localhost:5173

## Stage 7: form and validation
Tasks can be added from the page. The form is controlled and validated,
and every change (add, toggle, delete) goes to the API before it shows up
in the list.

## Stage 8: routing and detail page
Three pages behind React Router: the list, a detail page at `/tasks/:id`,
and an about page, plus a 404 page. Component styles moved to CSS Modules.

## Stage 9: own backend
json-server is gone. The API is an Express server in `backend/`, with REST
routes, server side validation and CORS. Data is still kept in memory and
resets on restart. Resources: `/products`, `/swiper`, `/questions`,
`/reviews`, `/users`, `/addresses`, `/orders`.

Check the routes with curl (id 1 is the first review after a restart; since
stage 11 `/reviews` also needs the `Authorization` header shown there):

    curl -s -w ' -> %{http_code}\n' http://localhost:3001/reviews
    curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/reviews -H "Content-Type: application/json" -d '{"title":"From curl","productId":1}'
    curl -s -w ' -> %{http_code}\n' http://localhost:3001/reviews/1
    curl -s -w ' -> %{http_code}\n' -X PATCH http://localhost:3001/reviews/1 -H "Content-Type: application/json" -d '{"recommended":true}'
    curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/reviews -H "Content-Type: application/json" -d '{"title":""}'
    curl -s -w ' -> %{http_code}\n' -X DELETE http://localhost:3001/reviews/1
    curl -s -w ' -> %{http_code}\n' http://localhost:3001/reviews/999

The same checks run automatically with `npm test` in `backend/`.

## Stage 10: MariaDB and full CRUD
MariaDB runs in Docker. Data lives in tables with primary and foreign keys
(`database/schema.sql`), so it survives a server or container restart.
Every query is parameterized (`?`), and the column names come from the
validation schema, never from the client. `GET /products` and `GET /reviews`
use a `LEFT JOIN` to bring the category name (`categories` table), and
`GET /categories` lists them. Reviews can now also be edited on the product
page (Edit, then Save / Cancel / Delete), so CRUD is complete.

    cp .env.example .env
    docker compose up -d
    cd backend && npm run dev

Reset to the test data (deletes everything added since):

    docker compose down -v
    docker compose up -d

`npm test` in `backend/` checks the API against the running database,
including an SQL injection attempt and an invalid foreign key.

## Stage 11: authentication
Register and login with bcrypt hashed passwords and JWT. Every review, address
and order belongs to a user, and the user id always comes from the token, never
from the request. Another user's item answers 404, exactly like a missing one.
`/checkout` and `/profile` are private and redirect to `/login`. The catalog
(`/products`, `/swiper`, `/questions`, `/categories`) can be read without an
account, but writing needs a token. The product page shows only your own reviews.

Demo accounts: alex.morgan@example.com and bianca.pop@example.com, password
parola123. Reset the database once, because the `users` table changed:

    docker compose down -v
    docker compose up -d

The server does not start without a `JWT_SECRET` of at least 32 characters in
`backend/.env`. Generate your own:

    node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

| Route | Body | Answer |
| --- | --- | --- |
| `POST /auth/register` | `nume`, `email`, `parola` | 201 `{ token, user }`, 409 if the email is used |
| `POST /auth/login` | `email`, `parola` | `{ token, user }`, 401 with one message for any mistake |
| `GET /auth/me` | | the current user |
| `PATCH /users/me` | profile fields | the updated user |
| `PATCH /users/me/password` | `parolaCurenta`, `parolaNoua` | 204 |
| `DELETE /users/me` | | 204, also deletes the user's data |

    TOKEN=$(curl -s -X POST localhost:3001/auth/login -H "Content-Type: application/json" -d '{"email":"alex.morgan@example.com","parola":"parola123"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).token")
    curl -s -w ' -> %{http_code}\n' localhost:3001/reviews
    curl -s -w ' -> %{http_code}\n' -H "Authorization: Bearer $TOKEN" localhost:3001/reviews
    curl -s -w ' -> %{http_code}\n' -H "Authorization: Bearer $TOKEN" localhost:3001/reviews/3

The answers are 401, Alex's two reviews, and 404 (review 3 belongs to Bianca).
The token is kept in `localStorage`, which any script on the page could read;
a production app would use an `httpOnly` cookie.
