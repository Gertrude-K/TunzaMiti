# TunzaMiti

Care for the trees: a web app for recording tree plantings and following up on how many are still alive (SDG 15, target 15.2).

- `backend/`: Django + Django REST Framework API (SQLite for the demo)
- `frontend/`: React (Vite) single-page app

Pages: Dashboard, Groups, Plant trees, About, Contact, and Log in / Create account. Every page needs a login except the login page itself.

## Run it (two terminals)

### 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo       # optional: 8 demo plantings
python manage.py createsuperuser # optional: for /admin/ (to read contact messages)
python manage.py runserver       # http://127.0.0.1:8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                      # http://localhost:5173
```

Open http://localhost:5173. The dev server forwards `/api` and `/media` to Django, so no CORS setup is needed.

## Login

The whole site sits behind a login. Visitors are sent to the Log in / Create account page first, and the API rejects any request without a token (except register and login).
Contact messages are saved and can be read at `/admin/` (log in with the superuser).

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register/` | Create an account, returns a token |
| POST | `/api/auth/login/` | Log in, returns a token |
| POST | `/api/auth/logout/` | Log out |
| GET | `/api/auth/me/` | Current user |
| GET, POST | `/api/groups/` | List or create groups |
| GET, POST | `/api/sites/` | List sites with latest survival rate, or log a planting |
| GET | `/api/sites/{id}/` | Site details and check history |
| POST | `/api/sites/{id}/checks/` | Add a follow-up check |
| GET | `/api/summary/` | Dashboard totals |
| POST | `/api/contact/` | Send a contact message |

Survival rate = trees alive at latest check / trees planted x 100. `number_alive` can never be greater than `number_planted`.
The overall rate counts only sites that have had at least one check, so unchecked sites are not treated as dead trees.

Run backend tests: `python manage.py test`

## Before deploying

- Set `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=0` and `DJANGO_ALLOWED_HOSTS`.
- Switch `DATABASES` in `backend/config/settings.py` to PostgreSQL.
- `npm run build` creates `frontend/dist`; serve it from a web server that proxies `/api` and `/media` to Django.
- Re-check the figures on the About page against your sources before presenting.
