from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import CustomUser

COMPANY_DOMAIN = 'sskatt.com'


class UserSerializer(serializers.ModelSerializer):
    fullName = serializers.CharField(source='full_name', read_only=True)
    joinDate = serializers.DateField(source='join_date', read_only=True)
    avatarUrl = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = ['id', 'fullName', 'email', 'role', 'status',
                  'department', 'position', 'joinDate', 'avatarUrl']

    def get_avatarUrl(self, obj):
        if obj.avatar:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.avatar.url)
            return obj.avatar.url
        return None


class RegisterSerializer(serializers.Serializer):
    fullName = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(min_length=6, write_only=True)

    def validate_email(self, value):
        value = value.strip().lower()
        domain = value.split('@')[-1]
        if domain != COMPANY_DOMAIN:
            raise serializers.ValidationError(
                f'Please use your company email address (@{COMPANY_DOMAIN})'
            )
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError('Email already registered.')
        return value

    def create(self, validated_data):
        return CustomUser.objects.create_user(
            email=validated_data['email'].strip().lower(),
            password=validated_data['password'],
            full_name=validated_data['fullName'].strip(),
            role='employee',
            status='pending',
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate_email(self, value):
        return value.strip().lower()

    def validate(self, data):
        email = data['email'].strip().lower()
        password = data['password']
        user = authenticate(username=email, password=password)
        if not user:
            raise serializers.ValidationError('Invalid email or password.')
        if user.status == 'pending':
            raise serializers.ValidationError('Your account is pending admin approval.')
        if user.status == 'inactive':
            raise serializers.ValidationError('Your account has been deactivated.')
        data['user'] = user
        return data


class UpdateUserSerializer(serializers.ModelSerializer):
    fullName = serializers.CharField(source='full_name', required=False)

    class Meta:
        model = CustomUser
        fields = ['fullName', 'department', 'position', 'avatar']

    def update(self, instance, validated_data):
        instance.full_name = validated_data.get('full_name', instance.full_name)
        instance.department = validated_data.get('department', instance.department)
        instance.position = validated_data.get('position', instance.position)
        if 'avatar' in validated_data:
            instance.avatar = validated_data['avatar']
        instance.save()
        return instance


class AdminUpdateUserSerializer(serializers.ModelSerializer):
    fullName = serializers.CharField(source='full_name', required=False)

    class Meta:
        model = CustomUser
        fields = ['fullName', 'department', 'position', 'role', 'status']

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance
