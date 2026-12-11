(() => {
  "use strict";

  // 1. Mobile navigation drawer
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  function setMenuOpen(isOpen) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    mobileNav.hidden = !isOpen;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!currentlyOpen);
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });
  }

  // 2. Subtle reveal animations via IntersectionObserver
  const revealNodes = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealNodes.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealNodes.forEach((node) => observer.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  }

  // 3. Tournament card "Book" & Service "Select" pre-selection
  const tournamentSelect = document.getElementById("booking-tournament");
  const serviceCheckboxes = document.querySelectorAll('input[name="services"]');
  const dateInput = document.getElementById("booking-date");
  const nameInput = document.getElementById("booking-name");
  const bookButtons = document.querySelectorAll(".js-book-tournament");
  const serviceLinks = document.querySelectorAll(".js-book-service");

  function syncDateRequirement() {
    if (!tournamentSelect || !dateInput) return;
    const isTbc = tournamentSelect.value.toLowerCase().includes("to be confirmed");
    dateInput.required = !isTbc;
  }

  if (tournamentSelect) {
    tournamentSelect.addEventListener("change", syncDateRequirement);
  }

  bookButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const tournamentName = button.getAttribute("data-tournament");
      const presetDate = button.getAttribute("data-date");

      if (tournamentSelect && tournamentName) {
        tournamentSelect.value = tournamentName;
        syncDateRequirement();
      }

      if (dateInput && presetDate !== null) {
        dateInput.value = presetDate;
      }

      if (nameInput) {
        window.setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
      }
    });
  });

  serviceLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const serviceName = link.getAttribute("data-service");
      if (serviceName) {
        serviceCheckboxes.forEach((checkbox) => {
          if (checkbox.value === serviceName) {
            checkbox.checked = true;
          }
        });
      }
      if (nameInput) {
        window.setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
      }
    });
  });

  // 4. Booking form submission & confirmation
  const bookingForm = document.getElementById("booking-form");
  const formError = document.getElementById("form-error");
  const confirmationBox = document.getElementById("booking-confirmation");
  const confirmName = document.getElementById("confirm-name");
  const confirmInstagram = document.getElementById("confirm-instagram");
  const confirmWhatsapp = document.getElementById("confirm-whatsapp");
  const confirmSummary = document.getElementById("confirm-summary");
  const resetBookingBtn = document.getElementById("reset-booking");

  function showFormError(message) {
    if (!formError) return;
    formError.textContent = message;
    formError.hidden = false;
  }

  function clearFormError() {
    if (!formError) return;
    formError.textContent = "";
    formError.hidden = true;
  }

  function formatInstagramHandle(raw) {
    const trimmed = raw.trim().replace(/\s+/g, "");
    if (!trimmed) return "";
    return trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
  }

  function appendSummaryRow(container, label, value) {
    const row = document.createElement("div");
    row.className = "confirmation-summary-row";

    const dt = document.createElement("dt");
    dt.textContent = label;

    const dd = document.createElement("dd");
    dd.textContent = value;

    row.append(dt, dd);
    container.appendChild(row);
  }

  if (bookingForm && confirmationBox) {
    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearFormError();

      const name = document.getElementById("booking-name").value.trim();
      const rawInstagram = document.getElementById("booking-instagram").value;
      const instagram = formatInstagramHandle(rawInstagram);
      const whatsapp = document.getElementById("booking-whatsapp").value.trim();
      const tournament = tournamentSelect ? tournamentSelect.value : "";
      const date = dateInput ? dateInput.value : "";
      const selectedServices = Array.from(serviceCheckboxes)
        .filter((checkbox) => checkbox.checked)
        .map((checkbox) => checkbox.value);
      const message = document.getElementById("booking-message").value.trim();
      const isTbc = tournament.toLowerCase().includes("to be confirmed");

      if (!name) {
        showFormError("Please enter your name.");
        return;
      }
      if (!instagram) {
        showFormError("Please enter your Instagram handle so we can reply via DM.");
        return;
      }
      if (!whatsapp) {
        showFormError("Please enter your WhatsApp phone number.");
        return;
      }
      if (!tournament) {
        showFormError("Please select a tournament.");
        return;
      }
      if (!date && !isTbc) {
        showFormError("Please select your preferred date.");
        return;
      }
      if (selectedServices.length === 0) {
        showFormError("Please select at least one service.");
        return;
      }

      if (confirmName) confirmName.textContent = name;
      if (confirmInstagram) confirmInstagram.textContent = instagram;
      if (confirmWhatsapp) confirmWhatsapp.textContent = whatsapp;

      if (confirmSummary) {
        confirmSummary.innerHTML = "";
        appendSummaryRow(confirmSummary, "WhatsApp", whatsapp);
        appendSummaryRow(confirmSummary, "Tournament", tournament);
        appendSummaryRow(confirmSummary, "Date", date || "To be confirmed");
        appendSummaryRow(
          confirmSummary,
          selectedServices.length > 1 ? "Services" : "Service",
          selectedServices.join(", ")
        );
        if (message) {
          appendSummaryRow(confirmSummary, "Message", message);
        }
      }

      bookingForm.hidden = true;
      confirmationBox.hidden = false;
      confirmationBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  if (resetBookingBtn && bookingForm && confirmationBox) {
    resetBookingBtn.addEventListener("click", () => {
      bookingForm.reset();
      syncDateRequirement();
      clearFormError();
      confirmationBox.hidden = true;
      bookingForm.hidden = false;
    });
  }

  // 5. Dynamic copyright year
  const yearNode = document.getElementById("year");
  if (yearNode) {
    yearNode.textContent = String(new Date().getFullYear());
  }
})();
