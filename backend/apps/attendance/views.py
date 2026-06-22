from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.utils import timezone
from datetime import datetime
import pytz

from .models import AttendanceRecord
from .serializers import AttendanceRecordSerializer

IST = pytz.timezone('Asia/Kolkata')


def get_ist_date():
    return datetime.now(IST).date()


def parse_iso(s):
    if not s:
        return None
    s = s.replace('Z', '+00:00')
    return datetime.fromisoformat(s)


def calc_break_seconds(breaks):
    total = 0
    for b in breaks:
        if b.get('start') and b.get('end'):
            total += int((parse_iso(b['end']) - parse_iso(b['start'])).total_seconds())
    return max(total, 0)


class ClockInView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        today = get_ist_date()
        user = request.user
        if AttendanceRecord.objects.filter(employee=user, date=today).exists():
            return Response({'error': 'Already clocked in today.'},
                            status=status.HTTP_400_BAD_REQUEST)
        now = timezone.now()
        ist_now = now.astimezone(IST)
        is_late = ist_now.hour > 9 or (ist_now.hour == 9 and ist_now.minute > 15)
        record = AttendanceRecord.objects.create(
            employee=user,
            date=today,
            login_time=now,
            status='working',
            is_late=is_late,
            breaks=[],
        )
        return Response(AttendanceRecordSerializer(record).data, status=status.HTTP_201_CREATED)


class ClockOutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        today = get_ist_date()
        record = AttendanceRecord.objects.filter(employee=request.user, date=today).first()
        if not record:
            return Response({'error': 'No clock-in found for today.'},
                            status=status.HTTP_404_NOT_FOUND)
        if record.status == 'logged_out':
            return Response({'error': 'Already clocked out.'}, status=status.HTTP_400_BAD_REQUEST)
        now = timezone.now()
        breaks = list(record.breaks or [])
        # Close any open break
        for b in breaks:
            if b.get('start') and not b.get('end'):
                b['end'] = now.isoformat()
        total_break_sec = calc_break_seconds(breaks)
        total_work_sec = int((now - record.login_time).total_seconds())
        effective_work_sec = max(total_work_sec - total_break_sec, 0)
        is_early_logout = effective_work_sec < 8 * 3600
        record.logout_time = now
        record.status = 'logged_out'
        record.breaks = breaks
        record.total_break_seconds = total_break_sec
        record.total_work_seconds = total_work_sec
        record.effective_work_seconds = effective_work_sec
        record.is_early_logout = is_early_logout
        record.save()
        return Response(AttendanceRecordSerializer(record).data)


class BreakStartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        today = get_ist_date()
        record = AttendanceRecord.objects.filter(employee=request.user, date=today).first()
        if not record or record.status != 'working':
            return Response({'error': 'Cannot start break — not currently working.'},
                            status=status.HTTP_400_BAD_REQUEST)
        now = timezone.now()
        breaks = list(record.breaks or [])
        breaks.append({'start': now.isoformat(), 'end': None})
        record.breaks = breaks
        record.status = 'on_break'
        record.save()
        return Response(AttendanceRecordSerializer(record).data)


class BreakEndView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        today = get_ist_date()
        record = AttendanceRecord.objects.filter(employee=request.user, date=today).first()
        if not record or record.status != 'on_break':
            return Response({'error': 'Not currently on break.'},
                            status=status.HTTP_400_BAD_REQUEST)
        now = timezone.now()
        breaks = list(record.breaks or [])
        for b in breaks:
            if b.get('start') and not b.get('end'):
                b['end'] = now.isoformat()
        total_break_sec = calc_break_seconds(breaks)
        record.breaks = breaks
        record.status = 'working'
        record.total_break_seconds = total_break_sec
        record.save()
        return Response(AttendanceRecordSerializer(record).data)


class AttendanceListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role == 'admin':
            qs = AttendanceRecord.objects.select_related('employee').all()
            emp_id = request.query_params.get('employee_id')
            date = request.query_params.get('date')
            if emp_id:
                qs = qs.filter(employee_id=emp_id)
            if date:
                qs = qs.filter(date=date)
        else:
            qs = AttendanceRecord.objects.filter(employee=request.user)
            date = request.query_params.get('date')
            if date:
                qs = qs.filter(date=date)
        return Response(AttendanceRecordSerializer(qs, many=True).data)


class TodayAttendanceView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        today = get_ist_date()
        if request.user.role == 'admin':
            qs = AttendanceRecord.objects.select_related('employee').filter(date=today)
            return Response(AttendanceRecordSerializer(qs, many=True).data)
        record = AttendanceRecord.objects.filter(employee=request.user, date=today).first()
        if not record:
            return Response(None)
        return Response(AttendanceRecordSerializer(record).data)
