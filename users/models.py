from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.core import validators
from django.utils.text import slugify
import uuid

class MyStripeModel(models.Model):
    name = models.CharField(max_length=100)
    stripe_subscription_id = models.CharField(max_length=100)

class djstripe_apikey(models.Model):
    pk_test_key = models.CharField(max_length=200,default='pk_test_51Mku9EE14Z4Hk4V5BKG2dFwZ8ap0kOynszmdcSK6B3i8eHgJ7k31R2P04FFhf5h81aPcts1HJt8FM72WcbgMxTMK00EqehpYJb')
    sk_test_key = models.CharField(max_length=200,default='sk_test_51Mku9EE14Z4Hk4V5gJrqBQHa8bpbykOeI5QR6x9NpvCAZy2s0CXhrZSH3SweUt4Cn13we0ruuidqeoQdykonjjUb00II87PiFB')
    pk_live_key = models.CharField(max_length=200,default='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')
    sk_live_key = models.CharField(max_length=200,default='pk_live_51Mku9EE14Z4Hk4V5EEXzw7a6RMSOAy9reqcM2bcgoiXCx6c7vKV5J4pdO8m78zKMSTjSz8A75AcaKNBnngNt6NsV00WuOcEhth')


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    referent = models.ForeignKey(User, on_delete=models.CASCADE, related_name='referent_user', null=True)
    refdate = models.DateField(null=True)
    paiddate = models.DateField(null=True)
    alreadypaid = models.IntegerField(default=0)
    tobepaid = models.IntegerField(null=True)
    planvaliduntill = models.DateField(null=True)
    plan = models.CharField(max_length=100, null=True)
    firstfree = models.IntegerField(null=True)
    secondfree = models.IntegerField(null=True)
    ip1 = models.CharField(null=True, max_length=40)
    ip2 = models.CharField(null=True, max_length=40)
    ip3 = models.CharField(null=True, max_length=40)
    ipdate1 = models.DateField(null=True)
    ipdate2 = models.DateField(null=True)
    ipdate3 = models.DateField(null=True)
    tuto = models.BooleanField(default=True)
    currency = models.CharField(null=True, default='USD', max_length=3)
    popustbool = models.BooleanField(default=False)


class StripeCustomer(models.Model):
    user = models.OneToOneField(to=User, on_delete=models.CASCADE)
    stripeCustomerId = models.CharField(max_length=255)
    stripeSubscriptionId = models.CharField(max_length=255)
    type = models.CharField(max_length=16,default='None')
    status = models.CharField(max_length=16,default='NONSUB')


class AfiliateFakt(models.Model):
    fakid = models.AutoField(primary_key=True)
    date = models.DateField(null=True)
    ammount = models.FloatField(null=True)
    user = models.ForeignKey(User, on_delete=models.DO_NOTHING)

class Product(models.Model):
    id = models.BigAutoField(
        primary_key=True
    )

    PriceId = models.CharField(max_length=255, blank=True)

    duration = models.PositiveIntegerField(
        verbose_name='Duration (in months)',
        validators=[
            validators.MinValueValidator(1),
            validators.MaxValueValidator(100),
        ]
    )

    price = models.FloatField(
        verbose_name='Price ($)',
        validators=[
            validators.MinValueValidator(50),
            validators.MaxValueValidator(100000)
        ]
    )



class Transaction(models.Model):
    transactionid = models.CharField(max_length=50,primary_key=True)
    userid = models.IntegerField()
    ammount = models.CharField(max_length=50, null=False)
    paiddate =  models.DateField()
    duration = models.CharField(max_length=50,null= True)
    currencyrate = models.FloatField(null=True)
    currenci = models.CharField(max_length=10,null=True)

class OrderDetail(models.Model):
    id = models.BigAutoField(
        primary_key=True
    )

    user = models.ForeignKey(to=User, on_delete=models.CASCADE, null = True)

    customer_email = models.EmailField(
        verbose_name='Customer Email'
    )

    product = models.ForeignKey(
        to=Product,
        verbose_name='Product',
        on_delete=models.PROTECT
    )

    name = models.CharField(max_length=50, null=True)

    amount = models.FloatField(
        verbose_name='Amount'
    )

    price = models.CharField(max_length=50, null=True)    

    currency_code = models.CharField(max_length=10, null=True)

    currency_rate = models.FloatField(null=True)

    stripe_payment_intent = models.CharField(
        max_length=200
    )

    has_paid = models.BooleanField(
        default=False,
        verbose_name='Payment Status'
    )

    created_on = models.DateTimeField(
        auto_now_add=True
    )

    updated_on = models.DateTimeField(
        auto_now_add=True
    )

@receiver(post_save, sender=User)
def create_profile(sender, instance, created, **kwargs):
    if created:
        Profile.objects.create(user=instance)

@receiver(post_save, sender=User)
def save_profile(sender, instance, **kwargs):
    instance.profile.save()

class BlogPost(models.Model):
    category = models.CharField(max_length=30)
    author = models.CharField(max_length=50)
    date = models.DateTimeField(auto_now_add=True)
    title = models.CharField(max_length=100)
    description = models.CharField(max_length=400)
    content = models.TextField()
    slug = models.SlugField(unique=True, max_length=200)
    background_img = models.CharField(max_length=200, null=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title
    
class BlogSubscription(models.Model):
    email = models.EmailField(unique=True)
    subscribed = models.BooleanField(default=False)
    unsubscribe_token = models.UUIDField(default=uuid.uuid4)

    def __str__(self):
        return self.email