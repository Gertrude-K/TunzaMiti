from datetime import date, timedelta

from django.core.management.base import BaseCommand

from trees.models import Group, PlantingSite, SurvivalCheck

# (group, type, county, site, species, planted, days ago, [(days after planting, alive)])
DEMO = [
    ("Kiserian Primary", "school", "Kajiado", "School field", "Grevillea", 200, 120, [(95, 150)]),
    ("Kiserian Primary", "school", "Kajiado", "Riverbank strip", "Croton", 80, 200, [(92, 70), (185, 66)]),
    ("St. Peter's Parish", "church", "Nairobi", "Church compound", "Mugumo", 40, 300, [(90, 38), (180, 37), (360, 36)]),
    ("Bomet Youth Group", "community", "Bomet", "Tea farm boundary", "Podocarpus", 300, 220, [(91, 294), (183, 290)]),
    ("Samburu Greens", "ngo", "Samburu", "Dry hill", "Acacia", 500, 190, [(90, 310), (180, 300)]),
    ("Kisumu Girls High", "school", "Kisumu", "Lake edge", "Moringa", 120, 70, []),
    ("Nyeri Women's Group", "community", "Nyeri", "Water catchment", "Cedar", 250, 150, [(92, 232)]),
    ("Machakos ACK", "church", "Machakos", "Cemetery fence", "Neem", 90, 40, []),
]


class Command(BaseCommand):
    help = "Load demo plantings and checks."

    def handle(self, *args, **options):
        if PlantingSite.objects.exists():
            self.stdout.write("Data already exists, skipping.")
            return
        for g, gtype, county, site, species, planted, ago, checks in DEMO:
            group, _ = Group.objects.get_or_create(name=g, defaults={"type": gtype, "county": county})
            planted_on = date.today() - timedelta(days=ago)
            s = PlantingSite.objects.create(
                group=group, site_name=site, county=county, species=species,
                number_planted=planted, date_planted=planted_on,
            )
            for after, alive in checks:
                SurvivalCheck.objects.create(
                    site=s, date_checked=planted_on + timedelta(days=after), number_alive=alive
                )
        self.stdout.write(self.style.SUCCESS("Demo data loaded."))
