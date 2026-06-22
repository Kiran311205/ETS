from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from datetime import date

from .models import LeaveRequest
from .serializers import LeaveRequestSerializer

# Leave balance per year (days)
LEAVE_BALANCE = {'sick': 12, 'casual': 12, 'paid': 12}


class LeaveListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role == 'admin':
            qs = LeaveRequest.objects.select_related('employee', 'reviewed_by').all()
        else:
            qs = LeaveRequest.objects.filter(employee=request.user).select_related('reviewed_by')
        return Response(LeaveRequestSerializer(qs, many=True).data)

    def post(self, request):
        serializer = LeaveRequestSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            leave = serializer.save()
            return Response(LeaveRequestSerializer(leave).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LeaveDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self, pk, user):
        try:
            leave = LeaveRequest.objects.select_related('employee', 'reviewed_by').get(pk=pk)
            if user.role != 'admin' and leave.employee != user:
                return None, 'forbidden'
            return leave, None
        except LeaveRequest.DoesNotExist:
            return None, 'not_found'

    def delete(self, request, pk):
        leave, err = self.get_object(pk, request.user)
        if err == 'not_found':
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        if err == 'forbidden':
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
        if leave.status != 'pending':
            return Response({'error': 'Cannot delete a reviewed leave request.'},
                            status=status.HTTP_400_BAD_REQUEST)
        leave.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class LeaveReviewView(APIView):
    """Admin: approve or reject a leave request"""
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
        try:
            leave = LeaveRequest.objects.select_related('employee').get(pk=pk)
        except LeaveRequest.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('status')
        if new_status not in ['approved', 'rejected']:
            return Response({'error': 'status must be approved or rejected'},
                            status=status.HTTP_400_BAD_REQUEST)

        leave.status = new_status
        leave.reviewed_by = request.user
        leave.reviewed_on = date.today()
        if new_status == 'rejected':
            leave.rejection_reason = request.data.get('rejectionReason', '')
        leave.save()

        # Auto-create notification for the employee
        # pyrefly: ignore [missing-import]
        from apps.notifications.models import Notification
        notif_type = 'leave_approved' if new_status == 'approved' else 'leave_rejected'
        title = 'Leave Approved' if new_status == 'approved' else 'Leave Rejected'
        msg = (
            f"Your {leave.leave_type} leave from {leave.start_date} to {leave.end_date} "
            f"has been {new_status}."
        )
        if new_status == 'rejected' and leave.rejection_reason:
            msg += f" Reason: {leave.rejection_reason}"
        Notification.objects.create(
            employee=leave.employee, type=notif_type, title=title, message=msg
        )

        return Response(LeaveRequestSerializer(leave).data)


class LeaveBalanceView(APIView):
    """Employee: get remaining leave balance for current year"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        employee = request.user
        current_year = date.today().year
        approved = LeaveRequest.objects.filter(
            employee=employee,
            status='approved',
            start_date__year=current_year,
        )
        used = {'sick': 0, 'casual': 0, 'paid': 0}
        for leave in approved:
            if leave.leave_type in used:
                used[leave.leave_type] += leave.days

        balance = {}
        for lt, total in LEAVE_BALANCE.items():
            balance[lt] = {
                'total': total,
                'used': used[lt],
                'remaining': max(total - used[lt], 0),
            }
        return Response(balance)
