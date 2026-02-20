from django.http import Http404, HttpResponse
from django.conf import settings
import os

class ServeReactOrStaticMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        try:
            if response.status_code == 404:
                react_index_path = os.path.join(settings.BASE_DIR, 'frontend', 'build', 'index.html')

                if not os.path.exists(react_index_path) or request.path.startswith('/static/'):
                    return response
                else:
                    with open(react_index_path, 'r') as f:
                        return HttpResponse(f.read())
        except Http404:
            pass
        return response
