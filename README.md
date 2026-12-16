# RentReady

RentReady helps London renters compare neighbourhoods by monthly rent and weekly travel time to the places they visit regularly.

## Prerequisites

- Node (version in `frontend/.nvmrc`) and [nvm](https://github.com/nvm-sh/nvm)
- Python 3 with `venv`
- PostgreSQL, running locally

## First run

After cloning the repository, start PostgreSQL and run these commands from the project root.

```bash
cd frontend
nvm use
npm ci

cd ../backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp -n .env.example .env
```

`.env` holds local settings and stays out of Git. Check that the values in `backend/.env` match your local PostgreSQL setup.

Create the development and test databases. Skip a command if its database already exists.

```bash
createdb prospect
createdb prospect_test
```

The backend connects to these two local databases. There are no tables or migrations yet.

## Run locally

Open two terminals at the project root.

### Backend (Flask, port 5001)

```bash
cd backend
source .venv/bin/activate
python app.py
```

### Frontend (React and Vite, port 5173)

```bash
cd frontend
nvm use
npm run dev
```

Open [RentReady](http://localhost:5173).

Vite forwards requests under `/api` to Flask on port 5001, so the frontend always uses relative URLs such as `/api/health`.

## Check the frontend and backend are connected

With both servers running:

```bash
curl http://127.0.0.1:5001/api/health      # Flask directly
curl http://localhost:5173/api/health      # through the Vite proxy
```

Both should return `{"status":"ok"}`. A temporary demo page at [/demo](http://localhost:5173/demo) shows a button that runs a Python function and displays the result.

## Run the tests

Tests do not need the servers running. The backend tests use the `prospect_test` database for anything that touches PostgreSQL.

```bash
# Backend, from backend/
source .venv/bin/activate
python -m pytest

# Frontend, from frontend/
npm test
npm run lint
```
