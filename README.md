# RentReady

RentReady helps London renters compare neighbourhoods by monthly rent and weekly travel time to the places they visit regularly.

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

Check that `DATABASE_URL` in `backend/.env` matches your local PostgreSQL credentials. Keep `.env` out of Git.

From `backend/`, create the database and apply migrations. Skip the first command if the database already exists.

```bash
createdb rentready
python -m flask --app app db upgrade
```

## Run locally

Open two terminals at the project root.

### Backend (Flask)

```bash
cd backend
source .venv/bin/activate
python app.py
```

### Frontend (React and Vite)

```bash
cd frontend
nvm use
npm run dev
```

Open [RentReady](http://localhost:5173).

Vite forwards requests under `/api` to Flask on port 5001.