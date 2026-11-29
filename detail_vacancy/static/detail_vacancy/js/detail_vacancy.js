
document.addEventListener("DOMContentLoaded", () => {

  /* ============================================================
     1. НИЖНЯЯ ПАНЕЛЬ (показ/скрытие при скролле)
     ============================================================ */
  const vacancyCard = document.querySelector(".vacancy-card");
  const reviewsBlock = document.querySelector("#reviews-block");
  const footer = document.getElementById("vacancy-footer");

  if (vacancyCard && reviewsBlock && footer) {
    document.addEventListener("scroll", function () {
      const vacancyBottom = vacancyCard.getBoundingClientRect().bottom;
      const reviewsTop = reviewsBlock.getBoundingClientRect().top;

      if (vacancyBottom < 0 && reviewsTop > window.innerHeight) {
        footer.classList.remove("d-none");
      } else {
        footer.classList.add("d-none");
      }
    });
  }

  /* ============================================================
     2. МЕНЮ «ТРИ ТОЧКИ»
     ============================================================ */
  const moreBtn = document.getElementById("more-options-btn");
  const moreMenu = document.getElementById("more-options-menu");

  if (moreBtn && moreMenu) {
    moreBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      moreMenu.classList.toggle("d-none");
    });

    document.addEventListener("click", function () {
      if (!moreMenu.classList.contains("d-none")) {
        moreMenu.classList.add("d-none");
      }
    });

    // Действия кнопок меню
    const hideThis = document.getElementById("hide-this-vacancy");
    if (hideThis) {
      hideThis.addEventListener("click", function () {
        document.getElementById("vacancy-card-detail").style.display = "none";
        moreMenu.classList.add("d-none");
      });
    }

    const hideCompany = document.getElementById("hide-company-vacancies-1");
    if (hideCompany) {
      hideCompany.addEventListener("click", function () {
        const companyVacancies = document.querySelectorAll(".related-vacancies .card");
        companyVacancies.forEach(v => v.style.display = "none");
        const relatedBlock = document.querySelector(".related-vacancies");
        if (relatedBlock) relatedBlock.style.display = "none";
        moreMenu.classList.add("d-none");
      });
    }

    const reportVacancy = document.getElementById("report-vacancy");
    if (reportVacancy) {
      reportVacancy.addEventListener("click", function () {
        alert("Спасибо! Вакансия отправлена на модерацию.");
        moreMenu.classList.add("d-none");
      });
    }
  }

  /* ============================================================
     3. ИЗБРАННОЕ (звёздочки)
     ============================================================ */
  document.querySelectorAll(".favorite-icon").forEach(icon => {
    icon.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();

      const vacancyId = icon.dataset.id;

      fetch(`/vacancy/toggle/${vacancyId}/`, {
        method: "POST",
        headers: {
          "X-CSRFToken": getCookie("csrftoken"),
          "X-Requested-With": "XMLHttpRequest"
        }
      })
      .then(res => res.json())
      .then(data => {
        // Обновляем ВСЕ иконки с этим vacancyId (их может быть несколько на странице)
        document.querySelectorAll(`.favorite-icon[data-id="${vacancyId}"]`).forEach(el => {
          if (data.status === "added") {
            el.classList.remove("bi-star");
            el.classList.add("bi-star-fill", "text-warning");
          } else if (data.status === "removed") {
            el.classList.remove("bi-star-fill", "text-warning");
            el.classList.add("bi-star");
          }
        });
      })
      .catch(err => console.error("Ошибка избранного:", err));
    });
  });

  /* ============================================================
     4. УТИЛИТА: получение CSRF-токена из cookie
     ============================================================ */
  function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== "") {
      const cookies = document.cookie.split(";");
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i].trim();
        if (cookie.substring(0, name.length + 1) === (name + "=")) {
          cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
          break;
        }
      }
    }
    return cookieValue;
  }

});