from django.urls import path
from . import views

urlpatterns = [
    path('toggle/<int:vacancy_id>/', views.toggle_favorite, name='toggle_favorite'),
    path('company/hide/<int:pk>/', views.hide_company, name='hide_company')
]
