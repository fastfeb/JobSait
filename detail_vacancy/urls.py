from django.urls import path
from . import views


app_name = 'detail_vacancy'

urlpatterns = [
    path('vacancy/<int:id>/', views.DetailVacancyView.as_view(), name='detail_vacancy'),
    path('vacancy/hide/<int:pk>/', views.hide_vacancy, name='hide_vacancy'),
    path('vacancy/<int:vacancy_id>/complaint/', views.submit_complaint, name='complaint_vacancy'),
]
