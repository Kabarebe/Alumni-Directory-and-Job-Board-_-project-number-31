
import os

from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from supabase import create_client


class SupabaseUser:
    def __init__(self, user):
        self.id = user.id
        self.email = user.email
        self.is_authenticated = True


class SupabaseAuthentication(BaseAuthentication):

    def authenticate(self, request):
        auth_header = request.headers.get("Authorization")

        if not auth_header:
            return None

        if not auth_header.startswith("Bearer "):
            raise AuthenticationFailed("Invalid authorization header.")

        token = auth_header.split(" ", 1)[1].strip()

        try:
            supabase_url = os.getenv("SUPABASE_URL")
            supabase_key = os.getenv("SUPABASE_KEY")

            if not supabase_url or not supabase_key:
                raise AuthenticationFailed(
                    "Supabase environment variables are missing."
                )

            supabase = create_client(supabase_url, supabase_key)

            response = supabase.auth.get_user(token)
            user = response.user

            if not user:
                raise AuthenticationFailed("Invalid Supabase user.")

            return (SupabaseUser(user), token)

        except AuthenticationFailed:
            raise

        except Exception as error:
            print(
                "SUPABASE AUTH ERROR:",
                type(error).__name__,
                str(error)
            )
            raise AuthenticationFailed(
                "Supabase authentication failed."
            )
