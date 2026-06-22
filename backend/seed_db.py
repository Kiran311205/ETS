import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'worksphere.settings')
django.setup()

from apps.accounts.models import CustomUser

def seed():
    print("Seeding database...")
    # Create admin
    admin_email = 'admin@sskatt.com'
    if not CustomUser.objects.filter(email=admin_email).exists():
        CustomUser.objects.create_superuser(
            email=admin_email,
            password='admin123',
            full_name='Admin User'
        )
        print(f"Created superuser: {admin_email}")
    else:
        print(f"Superuser {admin_email} already exists.")


if __name__ == '__main__':
    seed()
