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

# ---- Admin page appearance ----
from django.contrib.auth.models import Group as AuthGroup
from django.contrib.admin.sites import NotRegistered
from rest_framework.authtoken.models import Token, TokenProxy

admin.site.site_header = "TunzaMiti administration"
admin.site.site_title = "TunzaMiti admin"
admin.site.index_title = "Manage TunzaMiti"

# Hide pages you don't need, so "Groups" only appears once.
for model in (AuthGroup, Token, TokenProxy):
    try:
        admin.site.unregister(model)
    except NotRegistered:
        pass


@admin.register(SurvivalCheck)
class SurvivalCheckAdmin(admin.ModelAdmin):
    list_display = ("site", "date_checked", "number_alive")
    list_filter = ("date_checked",)