from rest_framework.generics import CreateAPIView

from .serializers import ContactMessageSerializer


class ContactView(CreateAPIView):
    serializer_class = ContactMessageSerializer
