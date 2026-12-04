
(() => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      });
    });

    document.addEventListener("click", event => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      }
    });
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const revealItems = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // Envoi AJAX vers Formspree : le visiteur reste sur la page.
  const form = document.getElementById("contact-form");
  if (form) {
    const status = document.getElementById("form-status");
    const submitButton = document.getElementById("form-submit");
    const endpoint = form.getAttribute("action");

    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const originalButtonHTML = submitButton ? submitButton.innerHTML : "";
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.setAttribute("aria-busy", "true");
        submitButton.textContent = "Envoi en cours…";
      }
      if (status) {
        status.textContent = "Votre demande est en cours d’envoi…";
        status.classList.remove("is-success", "is-error");
      }

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          body: new FormData(form),
          headers: { "Accept": "application/json" }
        });

        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          const detail = Array.isArray(result.errors)
            ? result.errors.map(error => error.message).join(" ")
            : result.error;
          throw new Error(detail || "L’envoi n’a pas abouti. Veuillez réessayer.");
        }

        form.reset();
        if (status) {
          status.textContent = "Merci ! Votre message a bien été envoyé à FIDOMEK. Nous reviendrons vers vous dès que possible.";
          status.classList.add("is-success");
        }
      } catch (error) {
        if (status) {
          status.textContent = error.message || "Une erreur est survenue. Vérifiez votre connexion et réessayez.";
          status.classList.add("is-error");
        }
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.removeAttribute("aria-busy");
          submitButton.innerHTML = originalButtonHTML;
        }
      }
    });
  }
})();
