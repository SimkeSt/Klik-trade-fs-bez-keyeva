from django.contrib.auth.forms import PasswordChangeForm,UserChangeForm,UserCreationForm,PasswordResetForm,SetPasswordForm
from django.forms import ModelForm
from django import forms

from .models import User
from .models import Profile


class PasswordChangeForm(PasswordChangeForm):
    class Meta:
        model = User
        fields = ['old_password','new_password1', 'new_password2']

class SetPasswordForm(SetPasswordForm):
    class Meta:
        model = User
        fields = ['new_password1', 'new_password2']


class UserChangeForm1(UserChangeForm):
    class Meta:
        model = User
        fields = ['email']

class SignUP(UserCreationForm):
    class Meta:
        model = User
        fields = ['email', 'username']



class PasswordResetForm11(PasswordResetForm):
    def __init__(self, *args, **kwargs):
        super(PasswordResetForm, self).__init__(*args, **kwargs)