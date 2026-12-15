#!/usr/bin/env bash
# Build script for Render: builds the React app, then prepares Django.
set -o errexit

cd frontend
npm install
npm run build

cd ../backend
pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate --no-input

# Creates an admin account on the first deploy if these variables are set.
if [ -n "$DJANGO_SUPERUSER_USERNAME" ] && [ -n "$DJANGO_SUPERUSER_PASSWORD" ]; then
  python manage.py createsuperuser --no-input --email "${DJANGO_SUPERUSER_EMAIL:-admin@example.com}" || true
fi