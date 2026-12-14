from django.contrib import admin

from .models import Group, PlantingSite, SurvivalCheck


class SurvivalCheckInline(admin.TabularInline):
    model = SurvivalCheck
    extra = 0


@admin.register(Group)
class GroupAdmin(admin.ModelAdmin):
    list_display = ("name", "type", "county")
    list_filter = ("type",)


@admin.register(PlantingSite)
class PlantingSiteAdmin(admin.ModelAdmin):
    list_display = ("site_name", "group", "species", "number_planted", "date_planted")
    inlines = [SurvivalCheckInline]
