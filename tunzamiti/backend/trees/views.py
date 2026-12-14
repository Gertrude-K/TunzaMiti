from django.shortcuts import get_object_or_404
from rest_framework.generics import CreateAPIView, ListCreateAPIView, RetrieveAPIView
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Group, PlantingSite
from .serializers import GroupSerializer, PlantingSiteSerializer, SurvivalCheckSerializer


def sites_queryset():
    return PlantingSite.objects.select_related("group").prefetch_related("checks")


class GroupListCreate(ListCreateAPIView):
    queryset = Group.objects.all()
    serializer_class = GroupSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class SiteListCreate(ListCreateAPIView):
    serializer_class = PlantingSiteSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return sites_queryset()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class SiteDetail(RetrieveAPIView):
    serializer_class = PlantingSiteSerializer

    def get_queryset(self):
        return sites_queryset()


class CheckCreate(CreateAPIView):
    serializer_class = SurvivalCheckSerializer

    def get_site(self):
        return get_object_or_404(PlantingSite, pk=self.kwargs["pk"])

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["site"] = self.get_site()
        return context

    def perform_create(self, serializer):
        serializer.save(site=self.get_site(), created_by=self.request.user)


class SummaryView(APIView):
    """Totals for the dashboard.

    Survival rate = total alive across checked sites / total planted at those
    same sites x 100. Sites still awaiting a first check are left out of the
    rate so they do not look like dead trees.
    """

    def get(self, request):
        sites = list(sites_queryset())
        checked = [s for s in sites if s.latest_check]
        total_planted = sum(s.number_planted for s in sites)
        checked_planted = sum(s.number_planted for s in checked)
        total_alive = sum(s.number_alive for s in checked)
        rate = round(total_alive / checked_planted * 100, 1) if checked_planted else None
        return Response(
            {
                "sites": len(sites),
                "checked_sites": len(checked),
                "total_planted": total_planted,
                "checked_planted": checked_planted,
                "total_alive": total_alive,
                "survival_rate": rate,
            }
        )
