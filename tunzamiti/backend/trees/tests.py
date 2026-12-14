from datetime import date, timedelta

from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from .models import Group, PlantingSite


class TunzaMitiApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user("gertrude", "g@example.com", "s3cret-pass")
        self.group = Group.objects.create(name="Kiserian Primary", type="school", county="Kajiado")
        self.site = PlantingSite.objects.create(
            group=self.group,
            site_name="School field",
            county="Kajiado",
            species="Grevillea",
            number_planted=200,
            date_planted=date.today() - timedelta(days=100),
        )

    def login(self):
        response = self.client.post(
            "/api/auth/login/", {"username": "gertrude", "password": "s3cret-pass"}
        )
        self.assertEqual(response.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION="Token " + response.data["token"])

    def test_survival_is_75_percent(self):
        self.login()
        r = self.client.post(
            f"/api/sites/{self.site.id}/checks/",
            {"date_checked": str(date.today()), "number_alive": 150},
        )
        self.assertEqual(r.status_code, 201)
        detail = self.client.get(f"/api/sites/{self.site.id}/").data
        self.assertEqual(detail["survival_rate"], 75.0)
        summary = self.client.get("/api/summary/").data
        self.assertEqual(summary["total_alive"], 150)
        self.assertEqual(summary["survival_rate"], 75.0)

    def test_alive_cannot_exceed_planted(self):
        self.login()
        r = self.client.post(
            f"/api/sites/{self.site.id}/checks/",
            {"date_checked": str(date.today()), "number_alive": 201},
        )
        self.assertEqual(r.status_code, 400)
        self.assertIn("number_alive", r.data)

    def test_everything_needs_login(self):
        for url in ["/api/sites/", "/api/groups/", "/api/summary/", f"/api/sites/{self.site.id}/"]:
            self.assertEqual(self.client.get(url).status_code, 401, url)
        r = self.client.post(
            f"/api/sites/{self.site.id}/checks/",
            {"date_checked": str(date.today()), "number_alive": 10},
        )
        self.assertEqual(r.status_code, 401)

    def test_contact_message_saves_when_logged_in(self):
        self.login()
        r = self.client.post(
            "/api/contact/",
            {"name": "A", "email": "a@example.com", "subject": "Hi", "message": "Hello"},
        )
        self.assertEqual(r.status_code, 201)
