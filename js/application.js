
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzmo3ca3Ua79Ktg2DEeNibbYAC0TR7Y5nylFMC6gOw6SnAJ70tonqn9G7S694HerVCC/exec";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#applicationForm");
  const message = document.querySelector("#formMessage");
  const submitButton = form?.querySelector('[type="submit"]');

  const registrationInput = document.querySelector("#registrationNumber");
  const emailInput = document.querySelector("#email");
  const motivationInput = document.querySelector("#motivation");

  const currentYear = document.querySelector("#currentYear");

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  if (!form) {
    console.error("Application form was not found.");
    return;
  }

  function showMessage(text, type = "error") {
    if (!message) return;

    message.textContent = text;
    message.className = `form-message ${type}`;
    message.setAttribute("role", "status");
  }

  // Automatically capitalize registration number.
  registrationInput?.addEventListener("input", () => {
    registrationInput.value =
      registrationInput.value.toUpperCase();
  });

  // Preselect a position when supplied in the URL.
  const params = new URLSearchParams(window.location.search);
  const requestedPosition = params.get("position");
  const positionInput = document.querySelector("#position");

  if (requestedPosition && positionInput) {
    positionInput.value = requestedPosition;
  }

  // Create hidden iframe for Apps Script submission.
  let iframe = document.querySelector("#submissionFrame");

  if (!iframe) {
    iframe = document.createElement("iframe");
    iframe.name = "submissionFrame";
    iframe.id = "submissionFrame";
    iframe.style.display = "none";
    iframe.title = "Submission response";

    document.body.appendChild(iframe);
  }

  let submissionPending = false;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (submissionPending) return;

    const registrationNumber =
      registrationInput?.value.trim().toUpperCase() || "";

    const email =
      emailInput?.value.trim().toLowerCase() || "";

    const motivation =
      motivationInput?.value.trim() || "";

    // Registration number validation.
    const registrationPattern =
      /^E\d{3}-\d{2}-\d{4}\/\d{4}$/;

    if (!registrationPattern.test(registrationNumber)) {
      showMessage("Please enter a valid registration number.");
      registrationInput?.focus();
      return;
    }

    // Accept both official DeKUT email formats.
    const emailPattern =
      /^[^\s@]+@(?:students\.)?dkut\.ac\.ke$/i;

    if (!emailPattern.test(email)) {
      showMessage(
        "Please use your official DeKUT student email address."
      );
      emailInput?.focus();
      return;
    }

    // Motivation validation.
    if (motivation.length < 30 || motivation.length > 2000) {
      showMessage(
        "Your nomination motivation must be between 30 and 2000 characters."
      );
      motivationInput?.focus();
      return;
    }

    if (!form.reportValidity()) return;

    const application = {
      fullName:
        form.querySelector("#fullName")?.value.trim() || "",

      registrationNumber,

      course:
        form.querySelector("#course")?.value || "",

      yearOfStudy:
        form.querySelector("#yearOfStudy")?.value || "",

      email,

      phone:
        form.querySelector("#phone")?.value.trim() || "",

      position:
        form.querySelector("#position")?.value || "",

      motivation,

      servicePledge:
        form.querySelector("#servicePledge")?.checked || false
    };

    submissionPending = true;

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";
    }

    showMessage(
      "Sending your application. Please wait...",
      "info"
    );

    try {
      const submissionForm = document.createElement("form");

      submissionForm.method = "POST";
      submissionForm.action = SCRIPT_URL;
      submissionForm.target = "submissionFrame";
      submissionForm.style.display = "none";

      const dataField = document.createElement("input");

      dataField.type = "hidden";
      dataField.name = "payload";
      dataField.value = JSON.stringify(application);

      submissionForm.appendChild(dataField);
      document.body.appendChild(submissionForm);

      submissionForm.submit();
      submissionForm.remove();

      showMessage(
        "Your application request has been sent. Please wait for the nominations to end you will be informed if found eligible.",
        "info"
      );

      form.reset();

    } catch (error) {
      console.error("Application submission error:", error);

      showMessage(
        "We could not send your application. Please check your internet connection and try again."
      );

    } finally {
      submissionPending = false;

      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Application";
      }
    }
  });
});
