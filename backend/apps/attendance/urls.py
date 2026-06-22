from django.urls import path
from . import views

urlpatterns = [
    path('attendance/', views.AttendanceListView.as_view(), name='attendance-list'),
    path('attendance/today/', views.TodayAttendanceView.as_view(), name='attendance-today'),
    path('attendance/clock-in/', views.ClockInView.as_view(), name='clock-in'),
    path('attendance/clock-out/', views.ClockOutView.as_view(), name='clock-out'),
    path('attendance/break-start/', views.BreakStartView.as_view(), name='break-start'),
    path('attendance/break-end/', views.BreakEndView.as_view(), name='break-end'),
]
