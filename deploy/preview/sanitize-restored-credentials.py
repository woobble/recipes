"""Remove copied login and integration credentials from a preview DB snapshot.

Run only against the isolated preview database after an owner-approved restore:
    docker compose exec -T web_recipes python manage.py shell < sanitize-restored-credentials.py
"""

import uuid

from allauth.socialaccount.models import SocialAccount, SocialApp, SocialToken
from django.contrib.auth import get_user_model
from django.contrib.sessions.models import Session
from oauth2_provider.models import AccessToken as OAuthAccessToken
from oauth2_provider.models import RefreshToken as OAuthRefreshToken
from rest_framework.authtoken.models import Token

from cookbook.models import (
    AiProvider,
    ConnectorConfig,
    InviteLink,
    ShareLink,
    Storage,
    Sync,
    TelegramBot,
)


# Remove bearer tokens, copied OIDC bindings/configuration, public shares,
# invitations, and sessions before allowing testers to reach the restored DB.
SocialToken.objects.all().delete()
SocialAccount.objects.all().delete()
SocialApp.objects.all().delete()
OAuthAccessToken.objects.all().delete()
OAuthRefreshToken.objects.all().delete()
Token.objects.all().delete()
Session.objects.all().delete()
ShareLink.objects.all().delete()
InviteLink.objects.all().delete()

# Remove connector, cloud-storage, AI, and Telegram credentials and disable
# background/external actions. The preview environment also disables these.
ConnectorConfig.objects.all().update(
    enabled=False,
    token="",
    url="",
    todo_entity="",
)
Storage.objects.all().update(
    username="",
    password="",
    token="",
    url="",
)
Sync.objects.all().update(active=False)
AiProvider.objects.all().update(api_key="", url="")
TelegramBot.objects.all().delete()

# Disable all restored accounts and invalidate their passwords. Replace profile
# identifiers with non-routable values; retain user/space rows for later review.
User = get_user_model()
for user in User.objects.all().iterator():
    preview_identity = uuid.uuid4().hex
    user.username = f"preview-{preview_identity}"
    user.email = f"preview-{preview_identity}@example.invalid"
    user.first_name = ""
    user.last_name = ""
    user.set_unusable_password()
    user.is_active = False
    user.is_staff = False
    user.is_superuser = False
    user.last_login = None
    user.save(
        update_fields=[
            "username",
            "email",
            "first_name",
            "last_name",
            "password",
            "is_active",
            "is_staff",
            "is_superuser",
            "last_login",
        ]
    )

print("Preview credential sanitization complete. Create new tester accounts and assign space permissions before testing.")
