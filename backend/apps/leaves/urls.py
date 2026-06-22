from django.urls import path
from . import views

urlpatterns = [
    path('leaves/', views.LeaveListView.as_view(), name='leave-list'),
    path('leaves/balance/', views.LeaveBalanceView.as_view(), name='leave-balance'),
    path('leaves/<int:pk>/', views.LeaveDetailView.as_view(), name='leave-detail'),
    path('leaves/<int:pk>/review/', views.LeaveReviewView.as_view(), name='leave-review'),
]
