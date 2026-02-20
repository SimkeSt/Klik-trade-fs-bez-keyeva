from . import views
from django.urls import path, re_path
from django.conf import settings
from django.views.static import serve

from .views import MyTokenObtainPairView, MyTokenRefreshView

urlpatterns = [
    path("", views.getRoutes),
    path("csrf/", views.csrf),
    path("token/", MyTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", MyTokenRefreshView.as_view(), name="token_refresh"),

    path("register/step1/", views.register_step1, name="register_step1"),
    path("register/step2/", views.register_step2, name="register_step2"),
    path("register/step3/", views.register_step3, name="register_step3"),

    path("password-reset/step1/", views.password_reset_step1, name="password_reset_step1"),
    path("password-reset/step2/", views.password_reset_step2, name="password_reset_step2"),
    path("password-reset/step3/", views.password_reset_step3, name="password_reset_step3"),

    path("email-change/step1/", views.email_change_step1, name="email_change_step1"),
    path("email-change/step2/", views.email_change_step2, name="email_change_step2"),

    path("currency-change/", views.currency_change, name="currency_change"),
    path("currency-rate/", views.get_currency_rate, name="currency_rate"),

    path("password-change/", views.password_change, name="password_change"),

    path("remove-account/", views.remove_account, name="remove_account"),

    path("tutorial-check/", views.tutocheck, name="tuto_check"),
    path("tutorial-set/", views.tutosetter, name="tuto_setter"),

    path('userdata/', views.userdata, name='userdata'),
    path('affiliatedata/', views.AffiliateOverview , name="affiliatedata"),

    path('cryptodata/<pdays>/', views.cryptodata, name='cryptodata'),
    path('cryptohistorydata/<coin>/', views.cryptohistorydata, name='cryptohistorydata'),

    # path('crypto-selection/', views.ChooseFree, name='crypto-selection'),
    path('gcookie/',views.getcookie),

    path("isplata/", views.UserPayout, name="isplata"),

    path("moderator/", views.is_moderator, name="moderator"),

    path("pogleusere/", views.UserOverview, name="pogleusere"),
    path('users/<user_id>/', views.manage_users, name="manage_users"),

    path('plans/', views.plan_list_view_jwt, name='plan_list_view_jwt'),
    path('plans/<plan_id>/', views.manage_plans, name='manage_plans'),

    path('careers/<action_data>/', views.manage_careers, name='manage_careers'),

    path('blog/', views.BlogOverview, name="blog_overview"),
    path('blog/<slug>/', views.manage_blog, name='manage_blog'),
    path('blog/notify-subscribers/<slug>/', views.blog_notify_subscribers, name="blog_notify_subscribers"),

    path('payment-success/', views.payment_success, name='payment_success'),
    path('payment-fail/', views.payment_fail, name='payment_fail'),
    path('api/checkout-session/<id>/', views.create_checkout_session, name='api_checkout_session'),
    path("webhook/", views.stripe_webhook),
    path('subscription-details/', views.subscription_details),
    path('binancepull/<sign>/', views.binancepull, name='binancepull'),
    path('cancelsub/', views.cancelsub, name='cancelsub'),

    path('statistics/', views.ErrorDataFetcher),


    re_path(r'^(?P<path>.*)$', serve, {'document_root': settings.BASE_DIR / 'frontend' / 'build'}),
]