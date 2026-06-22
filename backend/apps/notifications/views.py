from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Notification, Announcement
from .serializers import NotificationSerializer, AnnouncementSerializer


class NotificationListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = Notification.objects.filter(employee=request.user)
        return Response(NotificationSerializer(qs, many=True).data)

    def post(self, request):
        if request.user.role != 'admin':
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
        
        emp_id = request.data.get('employeeId')
        if not emp_id:
            return Response({'error': 'employeeId is required'}, status=status.HTTP_400_BAD_REQUEST)
            
        # pyrefly: ignore [missing-import]
        from apps.accounts.models import CustomUser
        try:
            employee = CustomUser.objects.get(id=emp_id)
        except CustomUser.DoesNotExist:
            return Response({'error': 'Employee not found'}, status=status.HTTP_404_NOT_FOUND)
            
        serializer = NotificationSerializer(data=request.data)
        if serializer.is_valid():
            notif = serializer.save(employee=employee)
            return Response(NotificationSerializer(notif).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class NotificationMarkReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        try:
            notif = Notification.objects.get(pk=pk, employee=request.user)
        except Notification.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        notif.is_read = True
        notif.save()
        return Response(NotificationSerializer(notif).data)


class NotificationMarkAllReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        Notification.objects.filter(employee=request.user, is_read=False).update(is_read=True)
        return Response({'success': True, 'message': 'All notifications marked as read.'})


class AnnouncementListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = Announcement.objects.all()
        return Response(AnnouncementSerializer(qs, many=True).data)

    def post(self, request):
        if request.user.role != 'admin':
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
        serializer = AnnouncementSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            announcement = serializer.save()
            # Broadcast notification to all active employees
            # pyrefly: ignore [missing-import]
            from apps.accounts.models import CustomUser
            employees = CustomUser.objects.filter(role='employee', status='active')
            Notification.objects.bulk_create([
                Notification(
                    employee=emp,
                    type='announcement',
                    title=announcement.title,
                    message=announcement.content[:200],
                )
                for emp in employees
            ])
            return Response(AnnouncementSerializer(announcement).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AnnouncementDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
        try:
            ann = Announcement.objects.get(pk=pk)
        except Announcement.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        ann.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

