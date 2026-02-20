#users/views.py
import os


import yfinance as yf
from django.http.response import HttpResponseNotFound, JsonResponse
from django.shortcuts import get_object_or_404
from django.urls import reverse, reverse_lazy
from .models import *
from django.views.generic import ListView, CreateView, DetailView, TemplateView
import stripe
from django.conf import settings
import secrets


from functools import wraps
from jwt import decode, exceptions, ExpiredSignatureError
import jwt
import secrets, string, uuid, base64
import random

from django.core.cache import cache
from django.core.serializers import serialize
from django.core.files.storage import default_storage, FileSystemStorage

import urllib

import requests

from django.conf import settings
from django.shortcuts import render, redirect
from django.contrib.auth import get_user_model, authenticate
from django.contrib import messages
from django.template.loader import render_to_string
from django.utils.encoding import force_bytes, force_str
from django.core.mail import EmailMessage
from django.db.models.query_utils import Q
from django.contrib.sites.shortcuts import get_current_site
from audioop import reverse
from .tokens import account_activation_token
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.template.loader import render_to_string
from django.utils.encoding import force_bytes
from django.urls import reverse_lazy
from django.views.generic.edit import CreateView
from django.contrib.auth.models import User
from django.db.models.query_utils import Q

from django.middleware.csrf import get_token

from django.http import JsonResponse
import json
import urllib.request

import pandas as pd
import time
from datetime import datetime, timedelta


from django.http import HttpResponse

from django.contrib.auth.models import User
from .models import Profile
from .models import AfiliateFakt
from .models import Transaction
from .forms import  PasswordResetForm11, UserChangeForm1, PasswordChangeForm, SignUP,SetPasswordForm

from datetime import date
from itertools import chain


from django.contrib import messages
from django.views.decorators.csrf import csrf_protect, csrf_exempt

from django.contrib import messages
from django.views.generic import FormView
from django.urls import reverse

from django.views.generic import TemplateView


from rest_framework.response import Response
from rest_framework.decorators import api_view

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.tokens import RefreshToken

#######################################################################################
#######################################################################################
#OVDJE SU TI API-OVI
#######################################################################################
#######################################################################################

##################funkcije za analitiku######################

def mae_calc(df):
    bulja = 0
    velicina = df.error.size
    for i in df.error : 
      if float(i) != 0 :  
        bulja += abs(float(i))
      else : 
        velicina = velicina - 1
    res = (1/velicina)*(bulja)
    return res 

def mape_calc(df):
    bulja = 0
    velicina = df.error.size
    for i in range (df.error.size) : 
       if float(df.true_values_at_predicted_dates[i])!=0: 
        bulja += abs(float(df.error[i]))/float(df.true_values_at_predicted_dates[i])
       else: 
        velicina = velicina - 1
    res = (1/velicina)*(bulja) 
    return res

def recall_calc(df):
    #bulja ovde broji recall
    bulja = df.recall.value_counts()
    try:
     tp = bulja.tp
    except AttributeError:
     tp = 0
    try:
     fn = bulja.fn
    except AttributeError:
     fn = 0
    try:
     res = tp/(tp+fn)
    except ZeroDivisionError:
     res = 'try different interval'  
    return res 

def accuracy_calc(df):
    #Ovakva klasifikacija: tacna predvidjanja su ona kada n.mreza tacno predvidi kretanje vrednosti(tp,tn)
    bulja = df.recall.value_counts()
    try:
     tp = bulja.tp
    except AttributeError:
     tp = 0
    try:
     tn = bulja.tn
    except AttributeError:
     tn = 0
    try:
     fp = bulja.fp
    except AttributeError:
     fp = 0
    try:
     fn = bulja.fn
    except AttributeError:
     fn = 0
    try:
     res = (tp+tn)/(tp+fn+tn+fp)
    except ZeroDivisionError:
     res = 'try another interval'    
    return res   

def precision_calc(df):
    #bulja ovde broji recall
    bulja = df.recall.value_counts()
    try:
     tp = bulja.tp
    except AttributeError:
     tp = 0
    try:
     fp = bulja.fp
    except AttributeError:
     fp = 0
    try:
     res = tp/(tp+fp)
    except ZeroDivisionError:
     res = 'try different interval'  
    return res 

def rastavljac3(df,pred_type,csv_type): 
 err = df.error
 tv = df.true_values_at_predicted_dates
 rec = df.recall

 res = []
 res2 = []
 res3 = []
 if csv_type == 1:
    return df.reset_index(drop=True)
 else:
    for i in err:
          try:      
           a = i.split(' ')[pred_type-1]
           res.append(a)
          except IndexError:
            res.append(0)         

    for i in tv:
          try:      
           a = i.split(' ')[pred_type-1]
           res2.append(a)
          except IndexError:
            res2.append(0) 
            
    for i in rec:
          try:      
           a = i.split(' ')[pred_type-1]
           res3.append(a)
          except IndexError:
            res3.append(':(')   
    out_df = pd.DataFrame(#nacin za spajanje lista u df, vidi backfill mozda ima neku sjebanu logiku da prepravis u ovo
    {'error': res,
     'true_values_at_predicted_dates': res2,
     'recall': res3
    })
    out_df.reset_index(drop=True)
    return out_df

################ kraj funkcija za analitiku ####################


def jwt_login_required(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        access_token = request.headers.get("Authorization")

        if not access_token:
            return JsonResponse({'error': 'Missing access token'}, status=401)

        if access_token.startswith("Bearer "):
            access_token = access_token.split(" ")[1]

        try:
            decoded_token = jwt.decode(access_token, key=settings.JWT_SECRET_KEY, algorithms=["HS256"])
            user_id = decoded_token['user_id']
            user = User.objects.get(pk=user_id)
            request.user = user

        except ExpiredSignatureError:  # Catch the specific exception
            return JsonResponse({'error': 'Expired token'}, status=401)

        except (exceptions.DecodeError, User.DoesNotExist):
            return JsonResponse({'error': 'Invalid token'}, status=419)

        return view_func(request, *args, **kwargs)

    return wrapper

def csrf(request):
    return JsonResponse({'csrfToken': get_token(request)})

def ip(request):
    client_ip = request.META.get('REMOTE_ADDR')
    return JsonResponse({'ip': client_ip})

def PremiumSubCheck(request):
    if request.user.is_superuser:
        return True
    
    try:
        customer = StripeCustomer.objects.get(user_id=request.user.id)

        if not customer.status or customer.status != "SUB":
            return False

        return True
    except StripeCustomer.DoesNotExist:
        return False

@csrf_protect
@jwt_login_required
def create_portal_session(request):
    customer = StripeCustomer.objects.get(user_id = request.user.id)
    stripe.api_key = settings.STRIPE_ENDPOINT_SECRET
    portal_session = stripe.billing_portal.Session.create(
        customer=customer,
        return_url=request.scheme + '://' + request.get_host() + "/subscription-details/",
    )

    return redirect(portal_session.url)

@csrf_protect
@jwt_login_required
def subscription_details(request):
    return JsonResponse({"mdfk": "zvaka"})

@csrf_exempt
def stripe_webhook(request):
    stripe.api_key = settings.STRIPE_SECRET_KEY
    endpoint_secret = settings.STRIPE_ENDPOINT_SECRET
    payload = request.body
    sig_header = request.META["HTTP_STRIPE_SIGNATURE"]
    event = None

    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, endpoint_secret
        )
    except ValueError as e:
        # Invalid payload
        return HttpResponse(status=400)
    except stripe.error.SignatureVerificationError as e:
        # Invalid signature
        return HttpResponse(status=400)

    # handle the checkout.session.completed event
    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        amount = event['data']['object']['amount_total']

        plans = {
            999: '1month',
            2499: '3month',
            8999: '12month',
            6969: '1month',
            16969: '12month'#MAKNUTI!!!
        }

        # Fetch all the required data from session
        client_reference_id = session.get('client_reference_id')
        stripe_customer_id = session.get('customer')
        stripe_subscription_id = session.get("subscription")

        # Get the user and create a new StripeCustomer
        user = User.objects.get(id = client_reference_id)
        customer = StripeCustomer.objects.get(user_id=user.id)

        customer.stripeCustomerId = stripe_customer_id
        customer.stripeSubscriptionId = stripe_subscription_id
        customer.type = plans[amount]
        customer.status = "SUB"
        customer.save()
        print(user.username + " just subscrbed.")

    if event['type'] == 'customer.subscription.deleted':
        session = event["data"]["object"]

        # Fetch all the required data from session
        try:
            client_reference_id = session.get('client_reference_id')
            stripe_customer_id = session.get('customer')
            stripe_subscription_id = session.get("subscription")

            # Get the user and create a new StripeCustomer
            stripovaca =  StripeCustomer.objects.get(stripeCustomerId = stripe_customer_id)

            usercina = stripovaca.user

            usercina.profile.now = None
            usercina.profile.plan = None
            usercina.profile.planexp = None
            usercina.profile.planvaliduntill = None
            usercina.save()

            StripeCustomer.objects.update_or_create(
                user=usercina,
                stripeCustomerId=stripe_customer_id,
                stripeSubscriptionId=stripe_subscription_id,
                status="NONSUB"
            )

        except StripeCustomer.DoesNotExist :
            pass

    if event["type"] == "invoice.paid":
        session = event["data"]["object"]

        # Fetch all the required data from session
        client_reference_id = session.get('client_reference_id')
        stripe_customer_id = session.get('customer')
        stripe_subscription_id = session.get("subscription")
        stripovaca =  StripeCustomer.objects.get(stripeCustomerId = stripe_customer_id)

        usercina = stripovaca.user

        StripeCustomer.objects.update_or_create(
            user = usercina,
            stripeCustomerId=stripe_customer_id,
            stripeSubscriptionId=stripe_subscription_id,
            status="SUB"
        )

        payment_success_invoice(usercina)


    if event["type"] == "invoice.payment_failed":
        session = event["data"]["object"]

        client_reference_id = session.get('client_reference_id')
        stripe_customer_id = session.get('customer')
        stripe_subscription_id = session.get("subscription")
        stripe_customer_email = session.get('customer_email')

        price_id = session["lines"]["data"][0]["price"].get("id")

        product = Product.objects.get(PriceId=price_id)

        order = OrderDetail.objects.filter(amount=product.price).values().last()
        try:
            stripovaca = StripeCustomer.objects.get(stripeCustomerId=stripe_customer_id)

            stripovaca.status = "NONSUB"
            stripovaca.save()

            usercina = stripovaca.user

            send_email_view(
                {},
                [usercina.email],
                {
                    'template': 'payments/subscription-renewal-fail',
                    'locale': 'en',
                    'username': usercina.username,
                    'transaction_name': order.get('name'),
                    'transaction_amount': order.get('price')
                }
            )

        except StripeCustomer.DoesNotExist:
            usercina = User.objects.get(email=stripe_customer_email)

            send_email_view(
                {},
                [usercina.email],
                {
                    'template': 'payments/subscription-fail',
                    'locale': 'en',
                    'username': usercina.username,
                    'transaction_name': order.get('name'),
                    'transaction_amount': order.get('price')
                }
            )

    return HttpResponse(status=200)

@csrf_protect
@jwt_login_required
def UserPayout(request):
    if request.user.is_superuser:
        placeno=int(request.POST['paid'])
        uid=request.POST['profileid']
        user = User.objects.get(pk=uid)
        user.profile.alreadypaid = (user.profile.alreadypaid + placeno)
        user.profile.tobepaid = user.profile.tobepaid - placeno
        user.save()
        AffiliateOverview(request)
    else:
        return redirect(request,"kickout")

@csrf_protect
@jwt_login_required #predhodno bilo reflinkcreator
def AffiliateOverview(request):
    user=request.user

    count = Profile.objects.filter(referent=request.user).count()
    #nigga je affiliate isplata po 1 preporuci
    nigga=(Profile.objects.filter(referent=request.user).count())*10

    if(user.profile.alreadypaid != None):
        topay=nigga-user.profile.alreadypaid
    else:
        topay=nigga

    user.profile.tobepaid = topay
    user.save()

    affiliate_data = {
        'username': user.username,
        'alreadypaid': user.profile.alreadypaid,
        'tobepaid': topay,
        'totalpaid': nigga,
        'count': count
    }

    return JsonResponse(affiliate_data, status=200)

@csrf_protect
@jwt_login_required
def userdata(request):
    user_id = request.user.id

    if user_id is None:
        return JsonResponse({'error': 'Invalid user_id.'}, status=400)

    user = User.objects.filter(id=user_id).first()
    transactions = Transaction.objects.filter(userid=user_id)
    if user:
        user_data = {
            'username': user.username,
            'email': user.email,
            'currency' : user.profile.currency,
            'datejoined' : user.date_joined,
            'plan': user.profile.plan,
            'paiddate': user.profile.paiddate,
            'validuntill': user.profile.planvaliduntill,
            'transactions': json.loads(serialize('json', transactions))
        }
        return JsonResponse(user_data, status=200)
    else:
        return JsonResponse({'error': 'User not found.'}, status=400)


@csrf_protect
@jwt_login_required
def cryptodata(request, pdays = 1):
    # no_free_coins = freehandling(request)
    # if no_free_coins == True:
    #     return JsonResponse({'redirect': '/crypto-selection'}, status=303)

    premium = PremiumSubCheck(request)
    df = CoinDataFetcher(request,pdays)

    return JsonResponse({ 'context' : df.to_json(), 'isPremium': premium }, status=200)

def FreeCoinDataFetcher(pdays):
    pdays = int(pdays)
    target_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'forecast_data', f'test{pdays}.csv')
    df = pd.read_csv(target_file)

    df_res = pd.DataFrame()

    df_res = df.iloc[[0, 3, 19]]

    return df_res


def cryptodataFree(request):
    df = FreeCoinDataFetcher(1)

    return JsonResponse({ 'context' : df.to_json()}, status=200)

@csrf_protect
@jwt_login_required
def cryptohistorydata(request, coin):
    target_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'historical_data', f'{coin}.csv')
    df = pd.read_csv(target_file)

    return JsonResponse({ 'context' : df.to_json() }, status=200)

@csrf_protect
@jwt_login_required
def IsSuperUser(request):
    if request.user.is_superuser:
        return JsonResponse({'isSuper': True})
    else:
        return JsonResponse({'isSuper': False})

@csrf_protect
@jwt_login_required
def plan_list_view_jwt(request, checkSuperUser=False):
    if checkSuperUser:
        return request.user.is_superuser
    
    koeficijent = 1

    if "ID" in request.COOKIES.keys():
        user1 = User.objects.get(username=request.user.username)
        user12 = User.objects.get(username=request.COOKIES['ID'])
        if user12 != user1 and user12.profile.popustbool == True:
            koeficijent = 0.95
            cache.set(f'{user1.username}-koeficjent', 0.95, timeout=1800)

    try:
        customer = StripeCustomer.objects.get(user_id=request.user.id)
        transactions = Transaction.objects.filter(userid=request.user.id)

        if customer.status == "SUB" and len(transactions) > 0:
            return JsonResponse({'type': 'alert', 'path': 'plans-page-access', 'returnURL': '/settings#subscriptionAndPurchases'}, status=409)
    except:
        pass

    return plan_list_view(request, koeficijent)

def plan_list_view(request, koeficijent=1):
    plans = Product.objects.values()
    plans_list = list(plans)

    if plan_list_view_jwt(request, checkSuperUser=True) != True:
        for plan in plans_list:
            del plan["PriceId"]

    return JsonResponse({'plans': plans_list,'koeficijent': koeficijent}, status=200)

@csrf_protect
@jwt_login_required
def manage_users(request, user_id):
    try:
        data = json.loads(request.body.decode('utf-8'))
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    if request.user.is_superuser:
        if request.method == 'POST':
            try:
                user = User.objects.get(pk=user_id)
            except Product.DoesNotExist:
                return JsonResponse({'error': 'User not found'}, status=404)

            try:
                customer = StripeCustomer.objects.get(user_id=user_id)
            except StripeCustomer.DoesNotExist:
                StripeCustomer.objects.create(
                    user=user,
                    stripeCustomerId="",
                    stripeSubscriptionId="",
                    status="NONSUB"
                )
                customer = None

            if data['action'] == 'edit':
                plan = data['plan']
                alreadypaid = float(data['alreadypaid'])
                popustbool = bool(data['popustbool'])
                reset_device_limit = bool(data['reset_device_limit'])

                now = date.today()
                planexp = date.today()
                if customer:
                    status = customer.status

                if plan == '0':
                    now = None
                    plan = None
                    planexp = None
                    status = "NONSUB"

                elif plan == '1':
                    planexp = now + timedelta(days=30)
                    status = "SUB"
                elif plan == '3':
                    planexp = now + timedelta(days=90)
                    status = "SUB"
                elif plan == '12':
                    planexp = now + timedelta(days=365)
                    status = "SUB"

                if (reset_device_limit):
                    user.profile.ip1 = None
                    user.profile.ip2 = None
                    user.profile.ip3 = None
                    user.profile.ipdate1 = None
                    user.profile.ipdate2 = None
                    user.profile.ipdate3 = None

                user.profile.plan = plan
                user.profile.alreadypaid = alreadypaid
                user.profile.popustbool = popustbool
                user.profile.planvaliduntill = planexp
                user.profile.paiddate = now
                user.save()

                if customer:
                    customer.status = status
                    customer.save()

                return JsonResponse({'message': 'User updated successfully'}, status=200)

            elif data['action'] == 'delete':
                user.delete()

                if customer:
                    customer.delete()

                return JsonResponse({'message': 'User removed successfully'}, status=200)

            else:
                return JsonResponse({'error': 'Invalid action'})

    return JsonResponse({'error': 'Access denied'})

@csrf_protect
@jwt_login_required
def manage_plans(request, plan_id):
    try:
        data = json.loads(request.body.decode('utf-8'))
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    if request.user.is_superuser:
        if request.method == 'POST':
            if data['action'] == 'create':
                new_plan_data = {
                    'duration': data['duration'],
                    'price': data['price'],
                    'PriceId': data['PriceId']
                }
                new_plan = Product.objects.create(**new_plan_data)

                return JsonResponse({'plan_id': new_plan.id}, status=200)
            else:
                try:
                    plan = Product.objects.get(pk=plan_id)
                except Product.DoesNotExist:
                    return JsonResponse({'error': 'Plan not found'}, status=404)

                if data['action'] == 'edit':
                    updated_data = {
                        'duration': data['duration'],
                        'price': data['price'],
                        'PriceId': data['PriceId']
                    }
                    for field, value in updated_data.items():
                        setattr(plan, field, value)
                    plan.save()

                    return JsonResponse({'message': 'Plan updated successfully'}, status=200)

                elif data['action'] == 'delete':
                    plan.orderdetail_set.all().delete()
                    plan.delete()

                    return JsonResponse({'message': 'Plan removed successfully'}, status=200)

                else:
                    return JsonResponse({'error': 'Invalid action'})

    return JsonResponse({'error': 'Access denied'})

def blog_post_list(request, category=None, page_number='1'):
    total_posts = 0
    search_text = request.GET.get('q', '')

    posts_per_page = 10  # 10 postova po "stranici"
    start_index = (int(page_number) - 1) * posts_per_page
    end_index = start_index + posts_per_page

    try:
        if category:
            if category == 'latest':
                total_posts= BlogPost.objects.count()
                posts = BlogPost.objects.values().order_by('-date')[start_index:end_index]
            else:
                total_posts = BlogPost.objects.filter(category=category).count()
                posts = BlogPost.objects.filter(category=category).order_by('-date')[start_index:end_index].values()

            if request.method == 'GET':
                return render(
                    request,
                    'SEO/base.html',
                    {
                        'head': f'SEO/head/blog/category.html',
                        'page': f'SEO/blog/category.html',
                        'category': category.capitalize(),
                        'posts': posts,
                        'total_posts': total_posts,
                        'posts_per_page': posts_per_page
                    }
                )
        else:
            if search_text:
                query = Q(title__icontains=search_text) | Q(description__icontains=search_text)
                posts = BlogPost.objects.filter(query)[:5].values()
            else:
                total_posts= BlogPost.objects.count()
                posts = []
                categories = {
                    'featured': 8,
                    'tips': 4,
                    'news': 4
                }

                for category, count in categories.items():
                    posts.extend(BlogPost.objects.filter(category=category).order_by('-date')[:count].values())

                if request.method == 'GET':
                    categorized_posts = {}
                    for category, post_count in categories.items():
                        categorized_posts[category] = [post for post in posts if post.get('category') == category][:post_count]

                    return render(
                        request,
                        'SEO/base.html',
                        {
                            'head': f'SEO/head/blog/home.html',
                            'page': f'SEO/blog/home.html',
                            'latest_posts': posts[:3],
                            'categorized_posts': categorized_posts
                        }
                    )

        posts_list = list(posts)

        return JsonResponse({'posts': posts_list, 'total_posts': total_posts, 'posts_per_page': posts_per_page}, status=200)

    except BlogPost.DoesNotExist:
        return JsonResponse({'error': 'Blog category not found'}, status=404)

def blog_post(request, slug):
    if request.method != 'POST':
        return render(request, 'index.html')

    try:
        post = BlogPost.objects.get(slug=slug)

        post_data = {
            'category': post.category,
            'author': post.author,
            'date': post.date,
            'title': post.title,
            'description': post.description,
            'content': post.content,
            'slug': post.slug,
            'background_img': post.background_img
        }

        return JsonResponse({'post': post_data}, status=200)
    except BlogPost.DoesNotExist:
        return JsonResponse({'error': 'Blog post not found'}, status=400)

@csrf_protect
def blog_subscribe(request):
    if request.method != 'POST':
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8'))
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    email = data.get('email')
    subscription, created = BlogSubscription.objects.get_or_create(email=email)

    if subscription.subscribed:
        return JsonResponse({'message': 'You are already subscribed to our newsletter. Thank you!'}, status=200)

    subscription.subscribed = False
    subscription.save()

    send_email_view(
        request,
        [email],
        {
            'template': 'blog/subscription-confirmation',
            'footer': 'empty',
            'locale': 'en',
            'token': subscription.unsubscribe_token
        }
    )

    return JsonResponse({'message': 'Check your email to confirm your subscription'}, status=200)

@csrf_protect
def blog_subscribe_confirm(request, token):
    if request.method != 'GET':
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        subscription = BlogSubscription.objects.get(unsubscribe_token=token)
    except BlogSubscription.DoesNotExist:
        return JsonResponse({'message': "Invalid subscribe link."}, status=404)

    if subscription.subscribed:
        return redirect("/blog")

    subscription.subscribed = True
    subscription.save()

    return render(request, 'subscription-confirmation.html')

@csrf_protect
def blog_unsubscribe(request, token):
    if request.method != 'GET':
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        subscription = BlogSubscription.objects.get(unsubscribe_token=token)
    except BlogSubscription.DoesNotExist:
        return JsonResponse({'message': "Invalid unsubscribe link."}, status=404)

    if not subscription.subscribed:
        return redirect("/blog")

    subscription.subscribed = False
    subscription.save()

    return render(request, 'desubscription-confirmation.html', { 'email': subscription.email })

@csrf_protect
@jwt_login_required
def blog_notify_subscribers(request, slug):
    if request.user.is_superuser:
        if request.method == 'POST':
            try:
                post = BlogPost.objects.get(slug=slug)
            except Product.DoesNotExist:
                return JsonResponse({'error': 'Blog post not found'}, status=404)

            subscribers = BlogSubscription.objects.filter(subscribed=True)

            if subscribers:
                for subscriber in subscribers:
                    time.sleep(1) # da ne preoptereti zoho mail servere

                    send_email_view(
                        request,
                        [subscriber.email],
                        {
                            'template': 'blog/newsletter',
                            'footer': 'newsletter',
                            'subject': post.title,
                            'locale': 'en',
                            'slug': post.slug,
                            'category': post.category,
                            'author': post.author,
                            'title': post.title,
                            'description': post.description,
                            'background_img': post.background_img,
                            'unsubscribe_token': subscriber.unsubscribe_token,
                        }
                    )

            return JsonResponse({'message': 'Emails sent to subscribers successfully'}, status=200)

    return JsonResponse({'error': 'Access denied'})

@csrf_protect
@jwt_login_required
def blog_post_generate_seo_template(request, post, body_content):
    name = f'{post.slug}.html'
    base_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'templates', 'SEO')
    body_path = os.path.join(base_path, 'blog')
    head_path = os.path.join(base_path, 'head', 'blog')

    os.makedirs(body_path, exist_ok=True)
    os.makedirs(head_path, exist_ok=True)

    def write_html_to_file(html, path):
        try:
            fs = FileSystemStorage(location=path)
            with fs.open(name, 'w') as file:
                file.write(html)
        except IOError as e:
            print(f"Error writing HTML content to file: {e}")

    write_html_to_file(render_to_string("SEO/_partials/blog-navbar.html") + body_content, body_path)

    host = request.scheme + '://' + request.get_host()

    post_data = {
        "@context": "http://schema.org",
        "@type": "BlogPosting",
        "headline": post.title,
        "title": post.title,
        "category": post.category,
        "author": post.author,
        "description": post.description,
        "content": post.content,
        "url": f"{host}/blog/{post.slug}",
        "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": f"{host}/blog/{post.slug}"
        },
        "date": post.date.isoformat(),
        "datePublished": post.date.isoformat(),
        "publisher": {
            "@type": "Organization",
            "name": "Klik-Trade Blog",
            "logo": {
                "@type": "ImageObject",
                "url": f"{host}/android-chrome-192x192.png"
            }
        }
    }

    if post.background_img:
        post_data["image"] = {
            "@type": "ImageObject",
            "url": f"{host}/{post.background_img}"
        }
        post_data["background_img"] = f"{host}/{post.background_img}"

    post_json = json.dumps(post_data)

    head_content = f"""
    <meta name="description" content="{post.description}" />
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="Klik-Trade Blog">
    <meta property="og:title" content="{post.title}">
    <meta property="og:description" content="{post.description}">
    <meta property="og:image" content="{post.background_img}">
    <meta property="og:url" content="/blog/{post.slug}">
    <meta property="article:author" content="{post.author}">
    <meta property="article:published_time" content="{post.date}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{post.title}">
    <meta name="twitter:description" content="{post.description}">
    <meta name="twitter:image" content="{post.background_img}">
    <title>{post.title} | Klik-Trade Blog</title>
    <script id="ktb-post" type="application/ld+json">{post_json}</script>
    """

    write_html_to_file(head_content, head_path)

    return

@csrf_protect
@jwt_login_required
def blog_post_delete_seo_template(request, post_slug):
    name = f'{post_slug}.html'
    base_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'templates', 'SEO')
    body_path = os.path.join(base_path, 'blog', name)
    head_path = os.path.join(base_path, 'head', 'blog', name)

    try:
        os.remove(body_path)
        os.remove(head_path)
    except OSError as e:
        print(f"Error deleting file '{name}': {e}")

    return

@csrf_protect
@jwt_login_required
def BlogOverview(request):
    if request.user.is_superuser:
        page_number = request.GET.get('page', 1)
        search_text = request.GET.get('q', '')

        posts_per_page = 10  # 10 postova po "stranici"
        start_index = (int(page_number) - 1) * posts_per_page
        end_index = start_index + posts_per_page

        total_posts= BlogPost.objects.count()
        total_subscribers = BlogSubscription.objects.filter(subscribed=True).count()
        posts = BlogPost.objects.values().order_by('-date')[start_index:end_index]

        posts_list = list(posts)

        return JsonResponse(
            {
                'posts': posts_list,
                'total_posts': total_posts,
                'posts_per_page': posts_per_page,
                'total_subscribers': total_subscribers
            },
            status=200
        )

    return JsonResponse({'error': 'Access denied'})

@csrf_protect
@jwt_login_required
def manage_blog(request, slug):
    if request.user.is_superuser:
        if request.method == 'POST':
            type = request.POST.get('type')

            if type == 'create':
                category = request.POST.get('category')
                title = request.POST.get('title')
                description = request.POST.get('description', None)
                content = request.POST.get('content')
                content_html = request.POST.get('content-html')
                bg_name = request.POST.get('bg-name')

                background_img = ''
                author = request.user.username

                for key in request.FILES.keys():
                    file_url = 'static/img/blog'
                    file_obj = request.FILES[key]
                    file_name = file_obj.name
                    file_path = os.path.join(settings.BASE_DIR, "frontend/build", file_url, file_name)

                    if file_name == bg_name:
                        background_img = f'/{file_url}/{file_name}'

                    default_storage.save(file_path, file_obj)

                new_post = BlogPost.objects.create(
                    category=category,
                    author=author,
                    title=title,
                    description=description,
                    content=content,
                    background_img=background_img
                )

                blog_post_generate_seo_template(request, new_post, content_html)

                return JsonResponse({'slug': new_post.slug, 'author': new_post.author}, status=200)
            else:
                try:
                    post = BlogPost.objects.get(slug=slug)
                except Product.DoesNotExist:
                    return JsonResponse({'error': 'Blog post not found'}, status=404)

                if type == 'edit':
                    category = request.POST.get('category')
                    title = request.POST.get('title')
                    description = request.POST.get('description', None)
                    content = request.POST.get('content')
                    content_html = request.POST.get('content-html')
                    bg_name = request.POST.get('bg-name')

                    background_img = None

                    for key in request.FILES.keys():
                        file_url = 'static/img/blog'
                        file_obj = request.FILES[key]
                        file_name = file_obj.name
                        file_path = os.path.join(settings.BASE_DIR, "frontend/build", file_url, file_name)

                        if file_name == bg_name:
                            background_img = f'/{file_url}/{file_name}'

                        default_storage.save(file_path, file_obj)

                    updated_post = {
                        'category': category,
                        'title': title,
                        'description': description,
                        'content': content
                    }

                    if background_img:
                        updated_post['background_img'] = background_img

                    for field, value in updated_post.items():
                        setattr(post, field, value)
                    post.save()

                    blog_post_generate_seo_template(request, post, content_html)

                    return JsonResponse({'message': 'Post updated successfully'}, status=200)

                elif type == 'delete':
                    blog_post_delete_seo_template(request, post.slug)
                    post.delete()

                    return JsonResponse({'message': 'Post removed successfully'}, status=200)

                else:
                    return JsonResponse({'error': 'Invalid action'})

    return JsonResponse({'error': 'Access denied'})

@jwt_login_required
@csrf_protect
def create_checkout_session(request, id):
    if request.method == 'POST':
        data = json.loads(request.body.decode('utf-8'))
        price = data.get("price") / data.get('currency').get('rate')
        locale = data.get("locale")

        product = get_object_or_404(Product, pk=id)
        product_price = product.price

        user_profile = Profile.objects.get(user=request.user)
        user_email = user_profile.user.email

        if "ID" in request.COOKIES.keys():
            user1 = User.objects.get(username=request.user.username)
            user12 = User.objects.get(username=request.COOKIES['ID'])
            if user12 != user1 and user12.profile.popustbool == True:
                product_price = product_price * 0.95

        if round(price, 2) != round(product_price, 2):
            return JsonResponse({"error": "Contact us via support"}, status=400)

        if locale == "no":
            locale = "en"

        elif locale == "sr":
            locale = "hr"

        stripe.api_key = settings.STRIPE_SECRET_KEY
        domain_url = request.scheme + '://' + request.get_host()

        checkout_session = stripe.checkout.Session.create(
            customer_email = user_email,
            client_reference_id = user_profile.user.id,
            payment_method_types=['card'],
            line_items=[
                {
                    # 'price_data': {
                    #     'currency': data.get('currency').get('code'),
                    #     'product_data': {
                    #     'name': data.get('plan'),
                    #     },
                    #     'unit_amount': int(data.get("price") * 100),
                    # },
                    'price': product.PriceId,
                    'quantity': 1,
                }
            ],
            mode='subscription',
            locale=locale,
            success_url = domain_url + '/payment-success',
            cancel_url = domain_url + '/payment-failed',
        )

        order = OrderDetail()
        order.customer_email = user_email
        order.product = product
        order.stripe_payment_intent = checkout_session['id']
        order.name = data.get('plan')
        order.amount = product.price
        order.price = data.get('amount')
        order.currency_code = data.get('currency').get('code')
        order.currency_rate = data.get('currency').get('rate')
        order.user = request.user
        order.save()

        try:
            kmica = StripeCustomer.objects.get(user_id=request.user.id)
        except StripeCustomer.DoesNotExist:
            StripeCustomer.objects.create(
                user=request.user,
                stripeCustomerId="",
                stripeSubscriptionId=""
            )

        return JsonResponse({'sessionId': checkout_session.id, 'stripeKey': settings.STRIPE_PUBLISHABLE_KEY})

    return JsonResponse({"error": "Method not allowed"}, status=405)

@csrf_protect
def binancepull(request, sign):

    val1 = yf.Ticker(f"{sign}-USD").fast_info['lastPrice']


    return JsonResponse({"value": val1}, status=200)

def generate_transaction_id(length=21):
    characters = string.ascii_letters + string.digits
    transaction_id = ''.join(random.choice(characters) for _ in range(length))
    return transaction_id

@jwt_login_required
@csrf_protect
def payment_success(request):
    if request.method == 'POST':
        data = json.loads(request.body.decode('utf-8'))
        session_id = data.get('session_id')
        locale = data.get('locale')

        stripe.api_key = settings.STRIPE_SECRET_KEY

        session = stripe.checkout.Session.retrieve(session_id)

        if session.payment_status != 'paid':
            return JsonResponse({'redirect': '/payment-fail'}, status=303)

        try:
            order = OrderDetail.objects.get(stripe_payment_intent=session_id)
        except OrderDetail.DoesNotExist:
            return JsonResponse({'redirect': '/'}, status=303)

        if order.customer_email != request.user.profile.user.email:
            return JsonResponse({'redirect': '/'}, status=303)

        order.has_paid = True
        order.save()

        plan1 = ""
        planexp = date.today()

        cijenaprodukt = round(order.amount, 2)

        prod1 = Product.objects.get(price=cijenaprodukt)

        plan1 = str(prod1.duration)


        user_profile = Profile.objects.get(user=request.user)

        user_profile.paiddate = date.today()

        if "ID" in request.COOKIES.keys():
            user1 = User.objects.get(username=request.user.username)
            user12 = User.objects.get(username=request.COOKIES['ID'])
            if user12 != user1:
                user_profile.referent = user12
                user_profile.refdate = date.today()

        now = date.today()

        if plan1 == '1':
            planexp = now + timedelta(days=30)
            td = timedelta(days=30)
        elif plan1 == '3':
            planexp = now + timedelta(days=90)
            td = timedelta(days=90)
        elif plan1 == '12':
            planexp = now + timedelta(days=365)
            td = timedelta(days=365)


        # if user_profile.planvaliduntill is not None and user_profile.planvaliduntill > now:
        #     user_profile.planvaliduntill = user_profile.planvaliduntill + td
        #     user_profile.plan = user_profile.plan + " + " + plan1
        # else:
        user_profile.planvaliduntill = planexp
        user_profile.plan = plan1
        user_profile.save()

        transactionid = session_id
        userid = request.user.id
        ammount = cijenaprodukt
        paiddate = date.today()
        duration = plan1

        currency = order.currency_code
        currencyrate = order.currency_rate

        if cache.get(f'{user_profile.user.username}-koeficjent') != None:
            koef = cache.get(f'{user_profile.user.username}-koeficjent')
            ammount = str(koef * ammount)



        tr1 = Transaction(transactionid, userid, ammount, paiddate, duration, currencyrate, currency)
        tr1.save()

        send_email_view(
            request,
            [user_profile.user.email],
            {
                'template': 'payments/subscription-success',
                'locale': locale,
                'username': user_profile.user.username,
                'transaction_id': transactionid,
                'transaction_name': order.name,
                'transaction_amount': order.price
            }
        )

        cache.delete(f'{user_profile.user.username}-koeficjent')

        return JsonResponse({'success': True}, status=200)
    return JsonResponse({"error": "Method not allowed"}, status=405)


def payment_success_invoice(user1):
    locale = 'en'

    try:
        order = OrderDetail.objects.filter(user = user1).first()
    except OrderDetail.DoesNotExist:
        return False

    order.has_paid = True
    order.save()

    plan1 = ""
    planexp = date.today()

    cijenaprodukt = round(order.amount, 2)

    prod1 = Product.objects.get(price=cijenaprodukt)
    plan1 = str(prod1.duration)

    user_profile = Profile.objects.get(user=user1)
    user_profile.paiddate = date.today()

    now = date.today()

    if plan1 == '1':
        planexp = now + timedelta(days=30)
        td = timedelta(days=30)
    elif plan1 == '3':
        planexp = now + timedelta(days=90)
        td = timedelta(days=90)
    elif plan1 == '12':
        planexp = now + timedelta(days=365)
        td = timedelta(days=365)


    # if user_profile.planvaliduntill is not None and user_profile.planvaliduntill > now:
    #     user_profile.planvaliduntill = user_profile.planvaliduntill + td
    #     user_profile.plan = user_profile.plan + " + " + plan1
    # else:
    user_profile.planvaliduntill = planexp
    user_profile.plan = plan1
    user_profile.save()

    transactionid = order.stripe_payment_intent
    userid = user1.id
    ammount = cijenaprodukt
    paiddate = date.today()
    duration = plan1

    currency = order.currency_code
    currencyrate = order.currency_rate

    if Transaction.objects.filter(transactionid=transactionid).exists():
        transactionid = secrets.token_hex(20)

    tr1 = Transaction(transactionid, userid, ammount, paiddate, duration, currencyrate, currency)
    tr1.save()

    send_email_view(
        {},
        [user_profile.user.email],
        {
            'template': 'payments/subscription-renewal-success',
            'locale': locale,
            'username': user_profile.user.username,
            'transaction_id': transactionid,
            'transaction_name': order.name,
            'transaction_amount': order.price
        }
    )

    return True

@jwt_login_required
@csrf_protect
def payment_fail(request):
    if request.method == 'POST':
        data = json.loads(request.body.decode('utf-8'))
        session_id = data.get('session_id')
        locale = data.get('locale')

        try:
            order = OrderDetail.objects.get(stripe_payment_intent=session_id)
        except OrderDetail.DoesNotExist:
            return JsonResponse({'redirect': '/'}, status=303)

        if order.customer_email != request.user.profile.user.email:
            return JsonResponse({'redirect': '/'}, status=303)

        user_profile = Profile.objects.get(user=request.user)

        send_email_view(
            request,
            [user_profile.user.email],
            {
                'template': 'payments/subscription-fail',
                'locale': locale,
                'username': user_profile.user.username,
                'transaction_id': session_id,
                'transaction_name': order.name,
                'transaction_amount': order.price
            }
        )

        cache.delete(f'{user_profile.user.username}-koeficjent')

        return JsonResponse({'success': True}, status=200)
    return JsonResponse({"error": "Method not allowed"}, status=405)




@csrf_protect
@jwt_login_required
def currency_change(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8'))
            new_currency = data.get('new_currency')

            user = request.user
            user.profile.currency = new_currency
            user.save()

            return JsonResponse({}, status=200)

        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON data"}, status=400)

    return JsonResponse({"error": "Method not allowed"}, status=405)

@csrf_protect
@jwt_login_required
def cancelsub(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8'))
            locale = data.get('locale')
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON data"}, status=400)

        user123 = User.objects.get(id=request.user.id)

        try:
            stripe.api_key = settings.STRIPE_SECRET_KEY

            customer = StripeCustomer.objects.get(user_id = user123.id)

            subid = customer.stripeSubscriptionId
            # if not subid:
            #     user123.profile.now = None
            #     user123.profile.plan = None
            #     user123.profile.planexp = None
            #     user123.profile.planvaliduntill = None
            #     user123.save()
            #     raise StripeCustomer.DoesNotExist

            subscription = stripe.Subscription.retrieve(subid)

            if subscription.status != 'canceled':
                stripe.Subscription.modify(
                    subid,
                    cancel_at_period_end=True
                )
        except StripeCustomer.DoesNotExist:
            pass

        send_email_view(
            request,
            [user123.email],
            {
                'template': 'payments/subscription-cancel',
                'locale': locale,
                'username': user123.username,
            }
        )

        return JsonResponse({"message": "Subscription cancelled, at end of the subscription period, you won't be charged"}, status=200)

    return JsonResponse({"error": "Method not allowed"}, status=405)


@csrf_protect
@jwt_login_required
def get_currency_rate(request):
    user = request.user

    if request.method == 'POST':
        data = json.loads(request.body.decode('utf-8'))
        code = data.get('code')

        if code:
            currency = code
        else:
            return JsonResponse({"error": "Code not provided!"}, status=400)
    else:
        currency = user.profile.currency

    external_api_url = f"https://query2.finance.yahoo.com/v8/finance/chart/USD{currency}=X"

    try:
        headers = {"User-Agent": "Mozilla/5.0"}
        req = urllib.request.Request(external_api_url, headers=headers)

        with urllib.request.urlopen(req) as response:
            if response.status == 200:
                response_data = response.read().decode('utf-8')
                data = json.loads(response_data)

                regular_market_price = data.get("chart", {}).get("result", [{}])[0].get("meta", {}).get("regularMarketPrice")

                return JsonResponse({"code": currency, "rate": regular_market_price})

            else:
                return JsonResponse({"error": "Failed to fetch data from the external API"}, status=500)

    except urllib.error.URLError as e:
        return JsonResponse({"error": f"URL error: {str(e.reason)}"}, status=500)

    except json.JSONDecodeError as e:
        return JsonResponse({"error": f"JSON decoding error: {str(e)}"}, status=500)


@csrf_protect
@jwt_login_required
def email_change_step1(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8'))
            new_email = data.get('new_email')
            password = data.get('password')
            locale = data.get('locale')

            user = authenticate(username=request.user.username, password=password)
            if user is None:
                return JsonResponse({"type": "password"}, status=400)

            if User.objects.filter(email=new_email).exists():
                return JsonResponse({"type": "email"}, status=400)

            user_identifier = str(uuid.uuid4())
            verification_code = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(4))

            cache.set(user_identifier, {
                'verification_code': verification_code,
                'new_email': new_email
            }, timeout=60 * 60)

            send_email_view(
                request,
                [new_email],
                {
                    'template': 'verification/email-change',
                    'locale': locale,
                    'username': request.user.username,
                    'verification_code': verification_code
                }
            )

            return JsonResponse({"user_identifier": user_identifier}, status=200)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON data"}, status=400)

    return JsonResponse({"error": "Method not allowed"}, status=405)

@csrf_protect
@jwt_login_required
def email_change_step2(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8'))
            entered_verification_code = data.get('verification_code')
            user_identifier = data.get('user_identifier')

            stored_data = cache.get(user_identifier)
            if stored_data is None:
                return JsonResponse({"error": "Verification code not found"}, status=400)

            verification_code = stored_data['verification_code']
            new_email = stored_data['new_email']

            if entered_verification_code == verification_code:
                cache.delete(user_identifier)

                user = request.user
                user.email = new_email
                user.save()

                return JsonResponse({'new_email': new_email}, status=200)
            else:
                return JsonResponse({"error": "Invalid verification code"}, status=400)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON data"}, status=400)

    return JsonResponse({"error": "Method not allowed"}, status=405)

@csrf_protect
@jwt_login_required
def password_change(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8'))
            old_password = data.get('old_password')
            new_password = data.get('new_password')

            user = authenticate(username=request.user.username, password=old_password)
            if user is not None:
                user.set_password(new_password)
                user.save()

                return JsonResponse({"message": "Password changed successfully"}, status=200)
            else:
                return JsonResponse({"error": "Invalid old password"}, status=400)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON data"}, status=400)

    return JsonResponse({"error": "Method not allowed"}, status=405)

@csrf_protect
@jwt_login_required
def remove_account(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8'))
            password = data.get('password')

            user = authenticate(username=request.user.username, password=password)
            if user is not None:
                user.delete()

                try:
                    customer = StripeCustomer.objects.get(user_id=user.id)
                    customer.delete()
                except StripeCustomer.DoesNotExist:
                    pass

                return JsonResponse({"message": "Account removed successfully"}, status=200)
            else:
                return JsonResponse({"error": "Invalid password"}, status=400)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON data"}, status=400)

    return JsonResponse({"error": "Method not allowed"}, status=405)

def register_step1(request):
    if request.method == 'POST':
        data = json.loads(request.body.decode('utf-8'))
        email = data.get('email')
        username = data.get('username')
        locale = data.get('locale')

        if User.objects.filter(username=username).exists():
            return JsonResponse({"type": "username"}, status=400)

        if User.objects.filter(email=email).exists():
            return JsonResponse({"type": "email"}, status=400)

        user_identifier = str(uuid.uuid4())
        verification_code = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(4))

        cache.set(user_identifier, verification_code, timeout=60 * 5 + 30)

        send_email_view(
            request,
            [email],
            {
                'template': 'verification/registration',
                'locale': locale,
                'username': username,
                'verification_code': verification_code
            }
        )

        return JsonResponse({"user_identifier": user_identifier}, status=200)

    return JsonResponse({"error": "Method not allowed"}, status=405)

def register_step2(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8'))

            entered_verification_code = data.get('verification_code')
            user_identifier = data.get('user_identifier')
            verification_code = cache.get(user_identifier)

            if verification_code is None:
                return JsonResponse({"error": "Verification code not found"}, status=425)

            if entered_verification_code == verification_code:
                cache.delete(user_identifier)
                UUID = str(uuid.uuid4())
                cache.set(verification_code, UUID, timeout=60 * 60)

                return JsonResponse({"uuid": UUID}, status=200)
            else:
                return JsonResponse({"error": "Invalid verification code"}, status=400)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON data"}, status=400)

    return JsonResponse({"error": "Method not allowed"}, status=405)

def register_step3(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8'))

            username = data.get('username')
            email = data.get('email')
            password = data.get('password')
            verification_code = data.get('verification_code')
            uuid = data.get('uuid')

            cache_uuid = cache.get(verification_code)

            if cache_uuid is None:
                return JsonResponse({"error": "UUID not found"}, status=425)

            if cache_uuid == uuid:
                cache.delete(verification_code)
                user = User.objects.create_user(username, email, password)
                user.is_active = True
                user.save()

                return JsonResponse({}, status=200)
            else:
                return JsonResponse({"error": "Invalid uuid"}, status=400)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON data"}, status=400)

    return JsonResponse({"error": "Method not allowed"}, status=405)

def password_reset_step1(request):
    if request.method == 'POST':
        data = json.loads(request.body.decode('utf-8'))
        email = data.get('email')
        kmica = data.get('kmica')
        locale = data.get('locale')

        if not kmica:
            try:
                user = User.objects.get(email=email)
            except User.DoesNotExist:
                return JsonResponse({"type": "email"}, status=400)

            kmica = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(6))
            user_identifier = str(uuid.uuid4())

            cache.set(kmica, { 'uuid': user_identifier, 'email': email, 'username': user.username }, timeout=60 * 60 * 24)

            return JsonResponse({"kmica": kmica}, status=200)

        kmica_cache = cache.get(kmica)

        if kmica_cache is None:
            return JsonResponse({"error": "kmica not found"}, status=425)

        send_email_view(
            request,
            [email],
            {
                'template': 'verification/password-reset',
                'locale': locale,
                'username': kmica_cache['username'],
                'user_identifier': f'{kmica}-{kmica_cache["uuid"]}'
            }
        )

        return JsonResponse({}, status=200)

    return JsonResponse({"error": "Method not allowed"}, status=405)

def password_reset_step2(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8'))
            kmica, user_identifier = data.get('uuid').split('-', 1)

            kmica_cache = cache.get(kmica)

            if kmica_cache is None:
                return JsonResponse({"redirect": "/password-reset"}, status=303)

            if kmica_cache['uuid'] != user_identifier:
                return JsonResponse({"redirect": "/password-reset"}, status=303)

            return JsonResponse({}, status=200)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON data"}, status=400)

    return JsonResponse({"error": "Method not allowed"}, status=405)

def password_reset_step3(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8'))
            kmica, user_identifier = data.get('uuid').split('-', 1)
            password = data.get('password')

            kmica_cache = cache.get(kmica)

            if kmica_cache is None:
                return JsonResponse({"redirect": "/password-reset"}, status=303)

            if kmica_cache['uuid'] != user_identifier:
                return JsonResponse({"redirect": "/password-reset"}, status=303)

            email = kmica_cache['email']

            try:
                user = User.objects.get(email=email)
            except User.DoesNotExist:
                return JsonResponse({"redirect": "/password-reset"}, status=303)

            user.set_password(password)
            user.save()

            cache.delete(kmica)

            return JsonResponse({}, status=200)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON data"}, status=400)

    return JsonResponse({"error": "Method not allowed"}, status=405)

def freehandling(request):
    if PremiumSubCheck(request) == False or not request.user.is_superuser:
        userc = User.objects.get(id=request.user.id)
        if userc.profile.firstfree != None or userc.profile.secondfree != None:
            return False
        else:
            return True
    else:
        return False

def freehandling2(request):
    if PremiumSubCheck(request) == False or not request.user.is_superuser:
        # userc = User.objects.get(id=request.user.id)
        # if userc.profile.firstfree != None or userc.profile.secondfree != None:
        #     return False
        # else:
        return True
    else:
        return False

@csrf_protect
@jwt_login_required
def tutocheck(request):
    userc = User.objects.get(id=request.user.id)
    tutobool = userc.profile.tuto
    return JsonResponse({"tutorial": tutobool})

@csrf_protect
@jwt_login_required
def tutosetter(request):
    userc = User.objects.get(id=request.user.id)
    userc.profile.tuto = False
    userc.save()
    return JsonResponse({"success": True}, status = 200)

# @csrf_protect
# @jwt_login_required
# def ChooseFree(request):
#     if request.method == 'GET':
#         free_user = freehandling(request)

#         if free_user == True:
#             target_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'forecast_data', 'test1.csv')
#             df=pd.read_csv(target_file)
#             df=df[:4]

#             return JsonResponse({'context': df.to_json()}, status=200)
#         else:
#             return JsonResponse({'redirect': '/'}, status=303)

#     if request.method == 'POST':
#         try:
#             data = json.loads(request.body.decode('utf-8'))
#             firstFreeId = data.get('firstFreeId')
#             secondFreeId = data.get('secondFreeId')

#             user_profile = request.user.profile
#             user_profile.firstfree = firstFreeId
#             user_profile.secondfree = secondFreeId
#             user_profile.save()

#             return JsonResponse({'success': True}, status=200)
#         except json.JSONDecodeError:
#             return JsonResponse({"error": "Invalid JSON data"}, status=400)

#     return JsonResponse({"error": "Method not allowed"}, status=405)


def FreeGetter(request):
    userc = request.user
    free1 = userc.profile.firstfree
    free2 = userc.profile.secondfree
    return JsonResponse({'free1': free1, 'free2' : free2})

def AffiliateCounter(request):
    nia=(Profile.objects.filter(referent=request.user).count())
    return JsonResponse({'counter': nia})


def PremiumChecker(request):
    now = datetime.now().date()

    user123 = User.objects.get(id=request.user.id)

    if user123.is_superuser:
        return True

    if user123.profile.planvaliduntill != None:
        if user123.profile.planvaliduntill >= now :
            return True
        else:
            return False
    else:
        return False

def CoinDataFetcher(request,pdays):
    premium_user = PremiumSubCheck(request)
    # pdays = int(pdays)
    pdays = int(pdays) if premium_user else 1
    target_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'forecast_data', f'test{pdays}.csv')
    df = pd.read_csv(target_file)

    return df

    # if premium_user:
    #     return df
    # else:
    #     userc = request.user
    #     first_free = userc.profile.firstfree
    #     second_free = userc.profile.secondfree
    #     return df.iloc[[first_free, second_free]]


@csrf_protect
@jwt_login_required
def ErrorDataFetcher(request,csv_type,pdays, coin, begin_date, end_date):
   if request.user.is_superuser:
        csv_type = int(csv_type)
        target_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'historical_forecast_error',f'{coin}' ,f'err_{csv_type}.csv')
        err_df = pd.read_csv(target_file)
        # sece ga po izabranim datumima
        rslt = err_df[(err_df.prediction_date >= begin_date) & (err_df.prediction_date <= end_date)]
        
        #########################racunanje parametara######################

        mae = mae_calc(rastavljac3(rslt,pdays,csv_type))
        mape = mape_calc(rastavljac3(rslt,pdays,csv_type))
        recall = recall_calc(rastavljac3(rslt,pdays,csv_type))
        accuracy = accuracy_calc(rastavljac3(rslt,pdays,csv_type))
        precision = precision_calc(rastavljac3(rslt,pdays,csv_type))
        try:
         f1 = (2*precision*recall)/(precision+recall)
        except ZeroDivisionError:
            f1 = 'try another interval'
        ####################################################################

        rJSON = {
            'mae':mae,
            'mape':mape,
            'recall':recall,
            'accuracy':accuracy,
            'precision':precision,
            'f1':f1
        }

        return JsonResponse(rJSON, status=200)
   else:
        return redirect(request,"kickout")

@csrf_protect
@jwt_login_required
def is_moderator(request):
    if request.user.is_superuser:
        return JsonResponse({
            'moderator': request.user.username not in ['spele', 'velickovicdj', 'beremboca']
        }, status=200)
    else:
        return redirect(request,"kickout")

@csrf_protect
@jwt_login_required
def UserOverview(request):
    if request.user.is_superuser:
        total_users = User.objects.count()
        page_number = request.GET.get('page', 1)
        search_text = request.GET.get('q', '')

        if page_number == '-1':
            myusers = Profile.objects.all().values()
        elif search_text:
            try:
                query = Q(user__username__icontains=search_text) | Q(user__email__icontains=search_text)
                myusers = Profile.objects.filter(query).values()
            except User.DoesNotExist:
                myusers = []
        else:
            items_per_page = 10  # 10 usera po "stranici"
            start_index = (int(page_number) - 1) * items_per_page
            end_index = start_index + items_per_page
            myusers = Profile.objects.all().values()[start_index:end_index]

        myusers_list = list(myusers)

        for user_data in myusers_list:
            user_id = user_data.get('user_id')
            user = User.objects.get(id=user_id)

            user_data['email'] = user.email
            user_data['username'] = user.username
            user_data['is_superuser'] = user.is_superuser
            user_data['last_login'] = user.last_login

        return JsonResponse({'myusers': myusers_list, 'total_users': total_users}, status=200)
    else:
        return redirect(request,"kickout") #ovdje vodi na kickout stranicu

def send_email_view(request, rec_email, context, files=None):
    subject = context.get('subject', None)

    if not subject:
        # ako postoje naslovi imejla onda postoje i template-ovi
        try:
            with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'templates', 'email', context['template'], 'subject', f'{context["locale"]}.txt'), 'r') as subject_file:
                subject = subject_file.read().strip()
        except FileNotFoundError as e:
            # ovo bi se dogodilo samo ako se prosledi nepostojeci locale, u prevodu neko pokusava sjebati aplikaciju
            return HttpResponse(f'Error sending email: {str(e)}')

    message = render_to_string(f'email/index.html', context)

    email = EmailMessage(
        subject=subject,
        body=message,
        from_email='info@klik-trade.com',
        to=rec_email
    )

    email.content_subtype = 'html'

    if files:
        for file_data in files:
            file_content = file_data.get('file', b'')
            file_name = file_data['name']
            email.attach(file_name, file_content)

    try:
        email.send()
        return HttpResponse('Email sent successfully!')
    except Exception as e:
        return HttpResponse(f'Error sending email: {str(e)}')

######################################################################################################################################
######################################################################################################################################
######################################################################################################################################
# OVDJE SU VIEWOVI KOJI NE TREBAJU PROMJENU ZA API
######################################################################################################################################
######################################################################################################################################
######################################################################################################################################

def getcookie(request):
    refid  = request.COOKIES['ID']
    return HttpResponse("ID: "+  refid);

class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Add custom claims
        token['user_id'] = user.id
        if (user.is_superuser == True):
            token['isSuperUser'] = user.is_superuser
        # ...

        return token

def get_client_ip(request):
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[-1].strip()
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip

class MyTokenRefreshView(TokenRefreshView):
    def post(self, request, *args, **kwargs):
        refresh_token = request.COOKIES.get('refresh')

        if not refresh_token:
            return JsonResponse({'error': 'Missing refresh token'}, status=302)

        try:
            refresh_token = RefreshToken(refresh_token)
            refresh_token.verify()
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=419)

        access_token = refresh_token.access_token

        return JsonResponse({'access': str(access_token)})

class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer

    def ip_checker(self, user, request_ip):
        if user.is_superuser:
            return None

        if not request_ip in [user.profile.ip1, user.profile.ip2, user.profile.ip3]:
            now = datetime.now().date()
            prije7 = now - timedelta(days=3)

            logged_devices = sum(
                ipdate is not None and ipdate >= prije7 for ipdate in [
                    user.profile.ipdate1, user.profile.ipdate2, user.profile.ipdate3
                ]
            )

            if logged_devices >= 3:
                return JsonResponse({'error': 'You have reached the device limit. You can only log in from up to 3 different devices within a 7-day period.'}, status=429)

            if request_ip == user.profile.ip1 or request_ip == user.profile.ip2 or request_ip == user.profile.ip3:
                pass
            else:
                if user.profile.ip1 is None or user.profile.ipdate1 is None or user.profile.ipdate1 <= prije7:
                    user.profile.ip1 = request_ip
                    user.profile.ipdate1 = now
                elif user.profile.ip2 is None or user.profile.ipdate2 is None or user.profile.ipdate2 <= prije7:
                    user.profile.ip2 = request_ip
                    user.profile.ipdate2 = now
                elif user.profile.ip3 is None or user.profile.ipdate3 is None or user.profile.ipdate3 <= prije7:
                    user.profile.ip3 = request_ip
                    user.profile.ipdate3 = now

            user.profile.save()

        return None

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        username = request.data.get('username')
        user = User.objects.get(username=username)
        user_ip = get_client_ip(request)

        ip_check_response = self.ip_checker(user, user_ip)
        if ip_check_response:
            return ip_check_response

        access = serializer.validated_data.get('access')
        refresh = serializer.validated_data.get('refresh')

        sid = secrets.token_hex(16)
        sid_info_raw = {'user_id': user.id}
        if user.is_superuser:
            sid_info_raw['isSuperUser'] = True

        encoded_data = base64.b64encode(json.dumps(sid_info_raw).encode()).decode()
        sid_info_encoded = f'{encoded_data}:{sid}'

        user.last_login = datetime.now()
        user.save()

        response = JsonResponse({'access': str(access), 'sid': sid, 'sid_info': sid_info_encoded})

        response.set_cookie('refresh', str(refresh), max_age=timedelta(days=90).total_seconds(), secure=True, httponly=True, samesite='Lax')

        return response

@api_view(["GET"])
def getRoutes(request):
    routes = [
        "/api/token",
        "/api/token/refresh"
    ]
    return Response(routes)

def update_profile(request, user_id):
    user = User.objects.get(pk=user_id)
    user.save()

def querytrans(request,userid1):
    transactions = Transaction.objects.filter(userid=userid1)
    return JsonResponse({'transactions': transactions}, status=200)



def check_payment_status(request, payment_intent_id):
    # Set your Stripe secret key
    stripe.api_key = settings.STRIPE_SECRET_KEY

    try:
        # Retrieve the PaymentIntent from Stripe
        payment_intent = stripe.PaymentIntent.retrieve(payment_intent_id)

        # Check the status of the PaymentIntent
        if payment_intent.status == 'succeeded':
            return JsonResponse({'status': 'success', 'message': 'Payment was successful'})
        else:
            return JsonResponse({'status': 'failed', 'message': 'Payment failed'})

    except stripe.error.StripeError as e:
        return JsonResponse({'status': 'error', 'message': str(e)})


def insertFakt(request,userid,ammount):
    user123 = User.objects.get(id=userid)
    fakt = AfiliateFakt.objects.create(user=user123,ammount=ammount,date=date.today())
    fakt.save()
    return JsonResponse({'faktura': fakt}, status=200)


def queryFakt(request,userid1):
    fakt = AfiliateFakt.objects.filter(user=userid1)
    return JsonResponse({'faktura': fakt}, status=200)


def ko():
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/BTCUSDT_Binance_futures_data_day.csv", "sandevistan/BTC.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/LTCUSDT_Binance_futures_data_day.csv", "sandevistan/LTC.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/LINKUSDT_Binance_futures_data_day.csv", "sandevistan/LINK.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/BNBUSDT_Binance_futures_data_day.csv", "sandevistan/BNB.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/XRPUSDT_Binance_futures_data_day.csv", "sandevistan/XRP.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/EOSUSDT_Binance_futures_data_day.csv", "sandevistan/EOS.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/TRXUSDT_Binance_futures_data_day.csv", "sandevistan/TRX.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/NEOUSDT_Binance_futures_data_day.csv", "sandevistan/NEO.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/XLMUSDT_Binance_futures_data_day.csv", "sandevistan/XLM.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Kucoin_MATICUSDT_d.csv", "sandevistan/MATIC.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Kucoin_SOLUSDT_d.csv", "sandevistan/SOL.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Kucoin_EGLDUSDT_d.csv", "sandevistan/EGLD.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Kucoin_DOTUSDT_d.csv", "sandevistan/DOT.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Kucoin_DAOUSDT_d.csv", "sandevistan/DAO.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Kucoin_CAKEUSDT_d.csv", "sandevistan/CAKE.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Kucoin_AVAXUSDT_d.csv", "sandevistan/AVAX.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Kucoin_ALGOUSDT_d.csv", "sandevistan/ALGO.csv")

    df2 = [0] * 17

    df2[0]=pd.read_csv("sandevistan/BTC.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[1]=pd.read_csv("sandevistan/LTC.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[2]=pd.read_csv("sandevistan/LINK.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[3]=pd.read_csv("sandevistan/BNB.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[4]=pd.read_csv("sandevistan/XRP.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[5]=pd.read_csv("sandevistan/EOS.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[6]=pd.read_csv("sandevistan/TRX.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[7]=pd.read_csv("sandevistan/NEO.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[8]=pd.read_csv("sandevistan/XLM.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[9]=pd.read_csv("sandevistan/MATIC.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[10]=pd.read_csv("sandevistan/SOL.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[11]=pd.read_csv("sandevistan/EGLD.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[12]=pd.read_csv("sandevistan/DOT.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[13]=pd.read_csv("sandevistan/DAO.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[14]=pd.read_csv("sandevistan/CAKE.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[15]=pd.read_csv("sandevistan/AVAX.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)
    df2[16]=pd.read_csv("sandevistan/ALGO.csv", sep=r'\s*,\s*',header=0, encoding='ascii', engine='python',skiprows = 1)


    return JsonResponse({'data': df2}, status=200)

@csrf_protect
@jwt_login_required
def manage_careers(request, action_data):
    try:
        action_data = json.loads(action_data)
        data = json.loads(request.body.decode('utf-8'))
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    if request.user.is_superuser:
        if request.method == 'POST':
            json_file_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "positions.json")
            action_type = action_data['type']

            with open(json_file_path, 'r') as file:
                current_positions = json.load(file)

            if action_type == 'create':
                current_positions.append(data)

                with open(json_file_path, 'w') as file:
                    json.dump(current_positions, file)

                return JsonResponse({}, status=200)
            elif action_type == 'edit':
                data['applications'] = action_data.get('applications')

                for index, position in enumerate(current_positions):
                    if position['title'] == data['title']:
                        current_positions[index] = data

                with open(json_file_path, 'w') as file:
                    json.dump(current_positions, file)

                return JsonResponse({}, status=200)

            elif action_type == 'delete':
                current_positions = [position for position in current_positions if position['title'] != action_data['title']]

                with open(json_file_path, 'w') as file:
                    json.dump(current_positions, file)

                return JsonResponse({}, status=200)
            else:
                return JsonResponse({'error': 'Invalid action'})

    return JsonResponse({'error': 'Access denied'})

def career_position_list(request):
        json_file_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "positions.json")

        try:
            # Read JSON file
            with open(json_file_path, 'r') as file:
                data = json.load(file)
            # Serialize the data if necessary
            # For example, data = json.dumps(data)
            # Return JSON response
            return JsonResponse({ "positions": data }, status=200)
        except Exception as e:
            # Handle other exceptions
            return JsonResponse({'error': 'File not found'}, status=404)

def career_position_apply(request):
    try:
        email = request.POST.get('email')
        fullname = request.POST.get('fullname')
        message = request.POST.get('message', None)
        position = request.POST.get('position')

        files = []
        for key in request.FILES.keys():
            file_obj = request.FILES[key]
            files.append({
                'name': file_obj.name,
                'file': file_obj.read()  # Read file contents
            })

        send_email_view(
            request,
            ['djordje@klik-trade.com', 'stanicsimeon@klik-trade.com', 'jvminovic@klik-trade.com'],
            {
                'template': 'career/application-notify-staff',
                'locale': 'en',
                'email': email,
                'fullname': fullname,
                'message': message,
                'position': position,
                'file_count': len(files)
            },
            files
        )

        send_email_view(
            request,
            [email],
            {
                'template': 'career/application-confirmation',
                'locale': 'en',
                'first_name': fullname.split()[0],
                'position': position
            }
        )

        json_file_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "positions.json")

        with open(json_file_path, 'r') as file:
            current_positions = json.load(file)

        for index, position_obj in enumerate(current_positions):
            if position_obj['title'] == position:
                current_positions[index]['applications'] += 1

        with open(json_file_path, 'w') as file:
            json.dump(current_positions, file)

        return JsonResponse({}, status=200)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=400)