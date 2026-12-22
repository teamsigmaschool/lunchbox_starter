# LunchBox

## What it is

LunchBox is a small school canteen app. One page shows today's dishes, the details of one dish, and a form to add a new dish.

- Backend: Express on http://localhost:3000, with an in-memory PostgreSQL database (`pg-mem`). There is nothing to install or log in to, and the data resets every time the backend restarts.
- Frontend: Vite + React on http://localhost:5173.

This project has 3 bugs. Your job is to reproduce each bug, find the problem in the code and fix it.

## Set up and start

You need two terminals.

Terminal 1 (backend):

```
cd backend
npm i
npm run dev
```

You should see `LunchBox API running on http://localhost:3000`.

Terminal 2 (frontend):

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## The 3 bugs

### Bug 1: dish details do not load

- Reproduce: open localhost:5173 and click View on Nasi Lemak.
- Expected: the dish details show.
- Actual: the page says Could not load the dish (500).

### Bug 2: adding a dish fails

- Reproduce: open localhost:5173, fill the form with Mee Goreng, price 6.5, vendor Noodle Corner, category Noodles, click Add dish.
- Expected: the page says Dish added! and Mee Goreng appears in the list.
- Actual: the page says Could not add the dish (400) and the list does not change.

### Bug 3: a dish shows the wrong vendor

- Reproduce: open localhost:5173 and read the vendor of Nasi Lemak.
- Expected: Mak Cik Kitchen.
- Actual: Noodle Corner.
