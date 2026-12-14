from datetime import date

from rest_framework import serializers

from .models import Group, PlantingSite, SurvivalCheck


class GroupSerializer(serializers.ModelSerializer):
    type_label = serializers.CharField(source="get_type_display", read_only=True)

    class Meta:
        model = Group
        fields = ["id", "name", "type", "type_label", "county"]


class SurvivalCheckSerializer(serializers.ModelSerializer):
    class Meta:
        model = SurvivalCheck
        fields = ["id", "date_checked", "number_alive", "notes"]

    def validate(self, attrs):
        site = self.context.get("site")
        if site is None:
            return attrs
        if attrs["number_alive"] > site.number_planted:
            raise serializers.ValidationError(
                {"number_alive": f"Cannot be more than the {site.number_planted} trees planted."}
            )
        if attrs["date_checked"] < site.date_planted:
            raise serializers.ValidationError(
                {"date_checked": "The check cannot be before the planting date."}
            )
        if attrs["date_checked"] > date.today():
            raise serializers.ValidationError(
                {"date_checked": "The check date cannot be in the future."}
            )
        return attrs


class PlantingSiteSerializer(serializers.ModelSerializer):
    group_name = serializers.CharField(source="group.name", read_only=True)
    group_type = serializers.CharField(source="group.get_type_display", read_only=True)
    number_alive = serializers.ReadOnlyField()
    survival_rate = serializers.ReadOnlyField()
    status = serializers.ReadOnlyField()
    checks = SurvivalCheckSerializer(many=True, read_only=True)

    class Meta:
        model = PlantingSite
        fields = [
            "id",
            "group",
            "group_name",
            "group_type",
            "site_name",
            "county",
            "species",
            "number_planted",
            "date_planted",
            "photo",
            "number_alive",
            "survival_rate",
            "status",
            "checks",
        ]

    def validate_date_planted(self, value):
        if value > date.today():
            raise serializers.ValidationError("The planting date cannot be in the future.")
        return value
