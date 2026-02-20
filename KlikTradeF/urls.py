from django.urls import path,include,re_path
from django.shortcuts import render, redirect
from django.conf import settings
from django.contrib import admin
from users import views
from django.views.static import serve
from django.template.loader import get_template, TemplateDoesNotExist

react_routes = [
    "", 
    "login", 
    "register",
    "password-reset",
    "administrator",
    "forecast",
    "affiliate", 
    "settings",
    "plans",
    # "crypto-selection",
    "terms-of-use",
    "faq",
    "about",
    "careers",
    "logout",
    "payment-success",
    "payment-failed",
]

def render_react(request, path):
    page = f"{path}.html" if path else "landing.html"

    try:
        get_template(f"SEO/{page}")
        return render(request, "SEO/base.html", { "head": f"SEO/head/{page}", "page": f"SEO/{page}" })
    except TemplateDoesNotExist:
        return render(request, "index.html")
    
def afilliategetter(request, rid):
    response = redirect('/')
    response.set_cookie('ID', rid)
    return response

urlpatterns = [
    path('admin/', admin.site.urls),
    path('accounts/', include('django.contrib.auth.urls')),
    path("account/", include("users.urls")),
    path("ref/<str:rid>", afilliategetter, name='kuki'),

    path('freepull/', views.cryptodataFree),
    path('plans/', views.plan_list_view),
    
    path('blog', views.blog_post_list),
    path('blog/', views.blog_post_list),
    path('blog/categories', views.blog_post_list),
    path('blog/categories/', views.blog_post_list),
    path('blog/categories/<category>', views.blog_post_list),
    path('blog/categories/<category>/', views.blog_post_list),
    path('blog/categories/<category>/page/<page_number>', views.blog_post_list),
    path('blog/categories/<category>/page/<page_number>/', views.blog_post_list),
    path('blog/posts/<slug>/', views.blog_post),
    path('blog/subscribe/', views.blog_subscribe),
    path('blog/subscribe/<str:token>/', views.blog_subscribe_confirm),
    path('blog/unsubscribe/<str:token>/', views.blog_unsubscribe),
    path('blog/<subroute>',  lambda request, **kwargs : render_react(request, f"blog/{kwargs['subroute']}")),

    path("career/positions/", views.career_position_list),
    path("career/positions/apply/", views.career_position_apply),

    *[
        path(route, render_react, { "path": route }, name=route)
        for route in react_routes
    ],
    re_path(r'^(?P<path>.*)$', serve, {'document_root': settings.BASE_DIR / 'frontend' / 'build'}),
    # re_path(r'^.*$', render_react),  # Catch-all route for all paths
]