from django.shortcuts import render, get_object_or_404, redirect
from django.views.generic import DetailView
from companies.models import Vacancy, FeedbackCompany, Company, HiddenVacancy
from django.contrib.auth.mixins import LoginRequiredMixin
from core.models import SiteSettings
from users.models import Profile
from .utils import render_stars_html, split_lines
from companies.views import toggle_hidden_vacancy
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from companies.forms import ComplaintForm




class DetailVacancyView(LoginRequiredMixin, DetailView):
    model = Vacancy
    template_name = 'vacancy/detail_vacancy.html'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        vacancies = Vacancy.objects.exclude(hidden_by_user__user = self.request.user)

        site_settings = SiteSettings.objects.first()
        if site_settings:
            context['logo'] = site_settings.logo
        context['logo'] = None

        profile = get_object_or_404(Profile, user=self.request.user)
        context['user_city'] = profile.location if profile.location else 'Москва'

        vacancy = context['vacancy'] 
        vacancies_company = Vacancy.objects.filter(company=vacancy.company).exclude(pk=vacancy.pk)
        context['vacancies_company'] = vacancies_company

        similar_vacancy = Vacancy.objects.exclude(pk=vacancy.pk, company=vacancy.company)[:2]
        context['similar_vacancy'] = similar_vacancy

        feedbacks_company = FeedbackCompany.objects.filter(company=vacancy.company)
        context['feedbacks_company'] = feedbacks_company[:4]

        rating = Company.average_rating()
        context['stars_rating'] = render_stars_html(rating=context['rating'])

        context['responsibilities'] = split_lines(vacancy.responsibilities)

        context['conditions'] = split_lines(vacancy.conditions)

        return context

@login_required
def hide_vacancy(pk, request):
    if request.method == 'POST':
        vacancy = get_object_or_404(Vacancy, pk=pk)
        HiddenVacancy.objects.get_or_create(user=request.user, vacancy=vacancy)
        messages.success(request, 'Вакансия успешно добавлена в скрытые')

        return redirect('homepage_user:homepage')

@login_required
def submit_complaint(request, vacancy_id):
    vacancy = get_object_or_404(Vacancy, id=vacancy_id)
    if request.method == 'POST':
        form = ComplaintForm(request.POST)
        if form.is_valid():
            complaint = form.save(commit=False)
            complaint.vacancy = vacancy
            complaint.user = request.user
            complaint.save()
            complaint.user = messages.success(request, 'Жалоба успешно отправлена')
            redirect('detail_vacancy:detail_vacancy', pk=vacancy.id)
    else:
        form = ComplaintForm()
    context = {
        'form': form,
        'vacancy': vacancy,
    }
    return render(request, 'detail_vacancy/complaint.html', context)
         




