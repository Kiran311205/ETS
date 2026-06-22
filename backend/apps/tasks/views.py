from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import WorkTask
from .serializers import WorkTaskSerializer


class TaskListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        date = request.query_params.get('date')
        if request.user.role == 'admin':
            qs = WorkTask.objects.select_related('employee').all()
            emp_id = request.query_params.get('employee_id')
            if emp_id:
                qs = qs.filter(employee_id=emp_id)
        else:
            qs = WorkTask.objects.filter(employee=request.user)
        if date:
            qs = qs.filter(date=date)
        return Response(WorkTaskSerializer(qs, many=True).data)

    def post(self, request):
        serializer = WorkTaskSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            task = serializer.save()
            return Response(WorkTaskSerializer(task).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TaskDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self, pk, user):
        try:
            task = WorkTask.objects.select_related('employee').get(pk=pk)
            if user.role != 'admin' and task.employee != user:
                return None, 'forbidden'
            return task, None
        except WorkTask.DoesNotExist:
            return None, 'not_found'

    def put(self, request, pk):
        task, err = self.get_object(pk, request.user)
        if err == 'not_found':
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        if err == 'forbidden':
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
        serializer = WorkTaskSerializer(task, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(WorkTaskSerializer(task).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        task, err = self.get_object(pk, request.user)
        if err == 'not_found':
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        if err == 'forbidden':
            return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
        
        # Enforce that employees cannot delete past or future tasks
        if request.user.role != 'admin':
            from apps.attendance.views import get_ist_date
            if task.date != get_ist_date():
                return Response({'error': 'Cannot delete tasks of previous or future days.'}, status=status.HTTP_400_BAD_REQUEST)
                
        task.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
