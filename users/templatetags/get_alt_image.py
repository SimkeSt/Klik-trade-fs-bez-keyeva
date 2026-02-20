from django import template
import re

register = template.Library()

@register.filter
def get_alt_image(value):
    pattern = r"\.png|\.jpg|\.jpeg|\.gif"
    replaced_extension = re.sub(pattern, ".webp", value)
    return replaced_extension.replace("img/blog/", "img/blog/alt_")