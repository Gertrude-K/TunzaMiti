from django.urls import path

from .views import CheckCreate, GroupListCreate, SiteDetail, SiteListCreate, SummaryView

urlpatterns = [
    path("groups/", GroupListCreate.as_view()),
    path("sites/", SiteListCreate.as_view()),
    path("sites/<int:pk>/", SiteDetail.as_view()),
    path("sites/<int:pk>/checks/", CheckCreate.as_view()),
    path("summary/", SummaryView.as_view()),
]
