from django.conf import settings
from django.contrib import admin
from django.http import FileResponse, Http404
from django.urls import include, path, re_path
from django.views.static import serve


def react_app(request, path=""):
    """Send every non-API address to the React app so routes like /groups work on refresh."""
    index = settings.FRONTEND_DIST / "index.html"
    if not index.exists():
        raise Http404("The React app is not built yet. Run `npm run build` in the frontend folder.")
    return FileResponse(open(index, "rb"), content_type="text/html")


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/contact/", include("pages.urls")),
    path("api/", include("trees.urls")),
    # Uploaded planting photos. Fine for a small project; use cloud storage for heavy use.
    re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT}),
    re_path(r"^(?!api/|admin/|media/|static/).*$", react_app),
]