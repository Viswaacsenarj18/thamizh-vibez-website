/*
  THAMIZH VIBEZ — Website Scripts & Live Google Form Integration
  Connected directly to:
  https://docs.google.com/forms/d/e/1FAIpQLSfCGGmml_Ny-HASsSqrEhvpRJg6IqqNHvH4VEfhCE0PWco35Q/viewform
*/

document.documentElement.classList.add("js-enabled");

// Mobile navigation
const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("mainNav");
const header = document.getElementById("siteHeader");

function setMenuState(open) {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("nav-open", open);
}

menuBtn.addEventListener("click", () => {
  setMenuState(!nav.classList.contains("open"));
});

nav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => setMenuState(false));
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenuState(false);
    menuBtn.focus();
  }
});

// Smooth anchor navigation landing directly on each section heading
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  const hash = anchor.getAttribute("href");
  if (!hash || hash === "#") return;
  const target = document.getElementById(hash.slice(1));
  if (!target) return;

  anchor.addEventListener("click", event => {
    event.preventDefault();

    if (hash === "#home") {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    } else {
      const label = target.querySelector(".section-head-label") || target;
      const offset = header.offsetHeight + 28;
      const top = label.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion ? "auto" : "smooth" });
      target.querySelectorAll("[data-reveal]").forEach(el => el.classList.add("is-visible"));
    }

    if (history.replaceState) {
      history.replaceState(null, "", hash);
    }
  });
});

// Header scroll elevation
function updateHeader() {
  header.classList.toggle("scrolled", window.scrollY > 18);
}
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

// Scroll reveal animations
const revealItems = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
  );
  revealItems.forEach(el => revealObserver.observe(el));
} else {
  revealItems.forEach(el => el.classList.add("is-visible"));
}

// Active nav link on scroll
const sections = document.querySelectorAll("main section[id]");
const navLinks = nav.querySelectorAll("a[href^='#']:not(.nav-cta)");

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach(link => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-42% 0px -50% 0px" }
  );
  sections.forEach(section => sectionObserver.observe(section));
}

// 2-step Google Form submission handler -> Google Form Responses
const form = document.getElementById("enquiryForm");
const step1 = document.getElementById("formStep1");
const step2 = document.getElementById("formStep2");
const stepIndicator = document.getElementById("stepIndicator");
const stepProgressBar = document.getElementById("stepProgressBar");
const nextStepBtn = document.getElementById("nextStepBtn");
const prevStepBtn = document.getElementById("prevStepBtn");

const senderName = document.getElementById("senderName");
const senderEmail = document.getElementById("senderEmail");
const senderPhone = document.getElementById("senderPhone");
const requestType = document.getElementById("requestType");
const serviceDetail = document.getElementById("serviceDetail");
const budgetRange = document.getElementById("budgetRange");
const deliveryDate = document.getElementById("deliveryDate");
const dateYear = document.getElementById("dateYear");
const dateMonth = document.getElementById("dateMonth");
const dateDay = document.getElementById("dateDay");
const senderMessage = document.getElementById("senderMessage");
const findSource = document.getElementById("findSource");

const feedback1 = document.getElementById("formFeedback1");
const feedback2 = document.getElementById("formFeedback2");
const submitBtn = document.getElementById("submitBtn");
const submitBtnText = document.getElementById("submitBtnText");
const googleFormTarget = document.getElementById("googleFormTarget");
const formSuccess = document.getElementById("formSuccess");
const sendAnotherBtn = document.getElementById("sendAnotherBtn");

let awaitingFormResponse = false;

function goToStep(step) {
  const isStep2 = step === 2;
  step1.hidden = isStep2;
  step2.hidden = !isStep2;
  stepIndicator.textContent = isStep2 ? "Step 2 of 2" : "Step 1 of 2";
  stepProgressBar.style.width = isStep2 ? "100%" : "50%";
}

function showFeedback(el, msg) {
  el.textContent = msg;
  el.hidden = false;
}

function clearFeedback(el, inputs) {
  el.textContent = "";
  el.hidden = true;
  inputs.forEach(input => input.classList.remove("is-invalid"));
}

// Clear invalid state on typing
[senderName, senderEmail, senderPhone, senderMessage].forEach(el => {
  el.addEventListener("input", () => {
    el.classList.remove("is-invalid");
    if (el === senderMessage) {
      feedback2.hidden = true;
    } else {
      feedback1.hidden = true;
    }
  });
});

// Auto-pick a relevant service detail option when Request Type changes
const defaultServiceByType = {
  "- Poster Design": "🎨 Poster Design – Business Promotional Poster",
  "- Video Editing": "🎬 Video Editing – Instagram Reels",
  "- Website Development": "💻 Website Development – Business Website",
  "- Song Suggestion": "🎬 Video Editing – Lyrics & Status Video"
};

requestType.addEventListener("change", () => {
  const match = defaultServiceByType[requestType.value];
  if (match) serviceDetail.value = match;
});

function validateStep1() {
  clearFeedback(feedback1, [senderName, senderEmail, senderPhone]);

  const name = senderName.value.trim();
  const email = senderEmail.value.trim();
  const phone = senderPhone.value.trim();
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  let firstInvalid = null;
  if (!name) {
    senderName.classList.add("is-invalid");
    firstInvalid = firstInvalid || senderName;
  }
  if (!email || !emailValid) {
    senderEmail.classList.add("is-invalid");
    firstInvalid = firstInvalid || senderEmail;
  }
  if (!phone) {
    senderPhone.classList.add("is-invalid");
    firstInvalid = firstInvalid || senderPhone;
  }

  if (firstInvalid) {
    const msg = !emailValid && email
      ? "Please enter a valid email address."
      : "Please fill in your name, email ID, and WhatsApp number.";
    showFeedback(feedback1, msg);
    firstInvalid.focus();
    return false;
  }
  return true;
}

nextStepBtn.addEventListener("click", () => {
  if (validateStep1()) {
    goToStep(2);
    serviceDetail.focus();
  }
});

prevStepBtn.addEventListener("click", () => {
  goToStep(1);
});

function syncDateFields() {
  const val = deliveryDate.value;
  if (val && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
    const [y, m, d] = val.split("-");
    dateYear.value = y;
    dateMonth.value = String(parseInt(m, 10));
    dateDay.value = String(parseInt(d, 10));
    dateYear.disabled = false;
    dateMonth.disabled = false;
    dateDay.disabled = false;
  } else {
    dateYear.disabled = true;
    dateMonth.disabled = true;
    dateDay.disabled = true;
  }
}

function showSuccess() {
  awaitingFormResponse = false;
  submitBtn.disabled = false;
  submitBtnText.textContent = "Submit enquiry";
  findSource.disabled = false;
  form.reset();
  syncDateFields();
  goToStep(1);
  form.hidden = true;
  stepIndicator.textContent = "Submitted";
  stepProgressBar.style.width = "100%";
  formSuccess.hidden = false;
}

googleFormTarget.addEventListener("load", () => {
  if (awaitingFormResponse) {
    showSuccess();
  }
});

form.addEventListener("submit", event => {
  if (!validateStep1()) {
    event.preventDefault();
    goToStep(1);
    return;
  }

  clearFeedback(feedback2, [senderMessage]);
  if (!senderMessage.value.trim()) {
    event.preventDefault();
    senderMessage.classList.add("is-invalid");
    showFeedback(feedback2, "Please enter your message, project details, or song suggestion.");
    senderMessage.focus();
    return;
  }

  syncDateFields();
  // Do not submit empty value for optional radio field (Google Forms rejects empty radio strings)
  findSource.disabled = !findSource.value;
  awaitingFormResponse = true;
  submitBtn.disabled = true;
  submitBtnText.textContent = "Submitting...";

  // Safety fallback in case browser privacy settings suppress cross-origin iframe load events
  setTimeout(() => {
    if (awaitingFormResponse) {
      showSuccess();
    }
  }, 2500);
});

sendAnotherBtn.addEventListener("click", () => {
  formSuccess.hidden = true;
  form.hidden = false;
  goToStep(1);
  senderName.focus();
});

// Pre-select Request Type when clicking a service card or song suggestion link
document.querySelectorAll(".service-card .card-link").forEach((link, idx) => {
  const categories = ["- Poster Design", "- Video Editing", "- Website Development"];
  link.addEventListener("click", () => {
    if (categories[idx]) {
      requestType.value = categories[idx];
      if (defaultServiceByType[categories[idx]]) {
        serviceDetail.value = defaultServiceByType[categories[idx]];
      }
      goToStep(1);
    }
  });
});

const suggestBtn = document.querySelector(".suggestion-banner .btn");
if (suggestBtn) {
  suggestBtn.addEventListener("click", () => {
    requestType.value = "- Song Suggestion";
    serviceDetail.value = defaultServiceByType["- Song Suggestion"];
    budgetRange.value = "- Discuss with me";
    goToStep(1);
  });
}

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();
