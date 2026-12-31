
type RegistrationPayload = {
  registrationId: string;
  teamSize: number;
  teamName: string;

  member1: string;
  member2: string;
  member3: string;
  member4: string;

  hostel1: string;
  hostel2: string;
  hostel3: string;
  hostel4: string;

  room1: string;
  room2: string;
  room3: string;
  room4: string;

  year1: string;
  year2: string;
  year3: string;
  year4: string;

  gender1: string;
  gender2: string;
  gender3: string;
  gender4: string;

  year: string;
  allFirstYear: string;

  leaderName: string;
  leaderEmail: string;
  leaderContact: string;

  transactionId: string;

  screenshotName: string;
  screenshotMimeType: string;
  screenshotBase64: string;
};

type AppsScriptMessage = {
  source: "syntax-registration";
  success: boolean;
  message: string;
  registrationId?: string;
};

const SCRIPT_URL =
  import.meta.env.PUBLIC_APPS_SCRIPT_URL || "";

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp"
];

const PAYMENT_QR_CODES: Record<number, string> = {
  2: "/synhack/payment-qr-2.png",
  3: "/synhack/payment-qr-3.png",
  4: "/synhack/payment-qr-4.png"
};

export function initRegistrationForm(): void {
  const form = document.querySelector<HTMLFormElement>(
    "#registrationForm"
  );

  const teamSize = document.querySelector<HTMLSelectElement>(
    "#teamSize"
  );

  const memberBlocks = Array.from(
    document.querySelectorAll<HTMLElement>("[data-member-block]")
  );
  const memberInputs = Array.from(
    document.querySelectorAll<HTMLInputElement>("[name^='member']")
  );
  const memberHostelBlocks = Array.from(
    document.querySelectorAll<HTMLElement>("[data-member-hostel]")
  );
  const hostelInputs = Array.from(
    document.querySelectorAll<HTMLSelectElement>("[name^='hostel']")
  );
  const roomInputs = Array.from(
    document.querySelectorAll<HTMLInputElement>("[name^='room']")
  );
  const yearInputs = Array.from(
    document.querySelectorAll<HTMLSelectElement>("[name^='year']")
  );
  const genderInputs = Array.from(
    document.querySelectorAll<HTMLSelectElement>("[name^='gender']")
  );
  const memberAcademicBlocks = Array.from(
    document.querySelectorAll<HTMLElement>("[data-member-academic]")
  );
  const firstYearChoices = Array.from(
    document.querySelectorAll<HTMLInputElement>("[name='allFirstYear']")
  );
  const stepPanels = Array.from(
    document.querySelectorAll<HTMLElement>("[data-step-panel]")
  );
  const progressSteps = Array.from(
    document.querySelectorAll<HTMLElement>("[data-progress-step]")
  );
  const progressFill = document.querySelector<HTMLElement>(
    "#progressFill"
  );
  const stepCaption = document.querySelector<HTMLElement>(
    "#stepCaption"
  );

  const screenshot = document.querySelector<HTMLInputElement>(
    "#screenshot"
  );

  const paymentQrCode = document.querySelector<HTMLImageElement>(
    "#paymentQrCode"
  );

  const paymentQrDownload = document.querySelector<HTMLAnchorElement>(
    "#paymentQrDownload"
  );

  const preview = document.querySelector<HTMLDivElement>(
    "#screenshotPreview"
  );

  const previewImage = document.querySelector<HTMLImageElement>(
    "#previewImage"
  );

  const previewName = document.querySelector<HTMLElement>(
    "#previewName"
  );

  const previewSize = document.querySelector<HTMLElement>(
    "#previewSize"
  );

  const uploadMain = document.querySelector<HTMLElement>(
    "#uploadMain"
  );

  const uploadSub = document.querySelector<HTMLElement>(
    "#uploadSub"
  );

  const removeImage = document.querySelector<HTMLButtonElement>(
    "#removeImage"
  );

  const submitButton = document.querySelector<HTMLButtonElement>(
    "#submitBtn"
  );

  const submitButtonText = document.querySelector<HTMLElement>(
    "#submitButtonText"
  );

  const message = document.querySelector<HTMLElement>(
    "#message"
  );

  const responseFrame = document.querySelector<HTMLIFrameElement>(
    "#appsScriptFrame"
  );

  if (
    !form ||
    !teamSize ||
    !progressFill ||
    !stepCaption ||
    !paymentQrCode ||
    !paymentQrDownload ||
    stepPanels.length !== 3 ||
    progressSteps.length !== 3 ||
    !screenshot ||
    !preview ||
    !previewImage ||
    !previewName ||
    !previewSize ||
    !uploadMain ||
    !uploadSub ||
    !removeImage ||
    !submitButton ||
    !submitButtonText ||
    !message ||
    !responseFrame
  ) {
    return;
  }

  let previewUrl: string | null = null;
let submitting = false;
let responseTimer = 0;
let activeStep = 0;
let pendingRegistrationId = "";

  // Display success or error messages.
  const showMessage = (
    text: string,
    state: "success" | "error"
  ) => {
    message.textContent = text;
    message.dataset.state = state;
  };

  const updateFirstYearFields = () => {
    const selectedFirstYearChoice = firstYearChoices.find((choice) => choice.checked);
    const hasAnswered = Boolean(selectedFirstYearChoice);
    const allFirstYear = selectedFirstYearChoice?.value === "yes";
    const activeTeamSize = Number(teamSize.value);

    for (let memberNumber = 1; memberNumber <= 4; memberNumber += 1) {
      const isActive = memberNumber <= activeTeamSize;
      const yearInput = yearInputs.find((input) => input.name === `year${memberNumber}`);
      const genderInput = genderInputs.find((input) => input.name === `gender${memberNumber}`);
      const hostelInput = hostelInputs.find((input) => input.name === `hostel${memberNumber}`);
      const roomInput = roomInputs.find((input) => input.name === `room${memberNumber}`);
      const academicBlock = memberAcademicBlocks.find(
        (block) => Number(block.dataset.memberAcademic) === memberNumber
      );
      const memberHostelBlock = memberHostelBlocks.find(
        (block) => Number(block.dataset.memberHostel) === memberNumber
      );

      if (academicBlock) academicBlock.hidden = !isActive || !hasAnswered;

      if (yearInput) {
        if (allFirstYear && isActive) yearInput.value = "1st Year";
        yearInput.disabled = !isActive || !hasAnswered || allFirstYear;
        yearInput.required = isActive && hasAnswered;

        if (!isActive) yearInput.value = "";
      }

      if (genderInput) {
        genderInput.disabled = !isActive || !hasAnswered;
        genderInput.required = isActive && hasAnswered;

        if (!isActive) genderInput.value = "";
      }

      const needsHostel = isActive && Boolean(
        allFirstYear ||
        yearInput?.value === "1st Year" ||
        genderInput?.value === "Female"
      );

      if (memberHostelBlock) memberHostelBlock.hidden = !needsHostel;
      if (hostelInput) {
        hostelInput.disabled = !needsHostel;
        hostelInput.required = needsHostel;

        if (!needsHostel) hostelInput.value = "";
      }
      if (roomInput) {
        roomInput.disabled = !needsHostel;
        roomInput.required = needsHostel;

        if (!needsHostel) roomInput.value = "";
      }
    }
  };

  // Show only the selected number of teammates and their matching hostel fields.
  const updateTeamSize = () => {
    const size = Number(teamSize.value);
    const qrCodePath = PAYMENT_QR_CODES[size];
    paymentQrCode.src = qrCodePath;
    paymentQrCode.alt = `UPI payment QR code for a team of ${size} members`;
    paymentQrDownload.href = qrCodePath;
    paymentQrDownload.download = `syntax-payment-qr-${size}-members.png`;
    paymentQrDownload.setAttribute(
      "aria-label",
      `Download the payment QR code for a ${size}-member team`
    );

    memberInputs.forEach((input) => {
      const memberNumber = Number(input.name.replace("member", ""));
      const isActive = memberNumber <= size;
      const block = memberBlocks.find(
        (item) => Number(item.dataset.memberBlock) === memberNumber
      );

      if (block) block.hidden = !isActive;
      input.disabled = !isActive;
      input.required = isActive;

      if (!isActive) input.value = "";
    });

    updateFirstYearFields();
  };

  teamSize.addEventListener("change", updateTeamSize);
  firstYearChoices.forEach((choice) => {
    choice.addEventListener("change", () => {
      if (choice.value === "no") {
        yearInputs.forEach((input) => {
          input.value = "";
        });
      }

      updateFirstYearFields();
    });
  });
  [...yearInputs, ...genderInputs].forEach((input) => {
    input.addEventListener("change", updateFirstYearFields);
  });

  updateTeamSize();

  const setActiveStep = (step: number) => {
    activeStep = step;
    stepPanels.forEach((panel, index) => {
      panel.hidden = index !== step;
    });

    progressSteps.forEach((item, index) => {
      item.classList.toggle("is-active", index === step);
      item.classList.toggle("is-complete", index < step);

      if (index === step) {
        item.setAttribute("aria-current", "step");
      } else {
        item.removeAttribute("aria-current");
      }
    });

    progressFill.style.width = `${(step / (stepPanels.length - 1)) * 100}%`;
    stepCaption.textContent = ["TEAM DETAILS", "TEAM LEADER", "PAYMENT DETAILS"][step];

    const heading = stepPanels[step].querySelector<HTMLElement>("h3");
    heading?.focus();
  };

  const validateStep = (step: number): boolean => {
    const controls = Array.from(
      stepPanels[step].querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
        "input, select, textarea"
      )
    );
    const invalidControl = controls.find(
      (control) => !control.disabled && !control.checkValidity()
    );

    if (!invalidControl) return true;

    invalidControl.reportValidity();
    invalidControl.focus();
    return false;
  };

  document.querySelectorAll<HTMLButtonElement>("[data-step-next]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!validateStep(activeStep)) return;

      setActiveStep(Math.min(activeStep + 1, stepPanels.length - 1));
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-step-back]").forEach((button) => {
    button.addEventListener("click", () => {
      setActiveStep(Math.max(activeStep - 1, 0));
    });
  });

  // Clear the screenshot preview.
  const clearPreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    previewUrl = null;

    screenshot.value = "";

    preview.hidden = true;

    previewImage.removeAttribute("src");

    uploadMain.textContent = "Choose payment screenshot";

    uploadSub.textContent = "PNG, JPG or WEBP · Maximum 2 MB";
  };

  // Validate and preview the selected screenshot.
  screenshot.addEventListener("change", () => {
    if (screenshot.files && screenshot.files.length > 1) {
      clearPreview();
      showMessage("Upload only one payment screenshot.", "error");
      return;
    }

    const file = screenshot.files?.[0];

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      clearPreview();

      showMessage(
        "Please upload a PNG, JPG or WEBP image.",
        "error"
      );

      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      clearPreview();

      showMessage(
        "The screenshot must be 2 MB or smaller.",
        "error"
      );

      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    previewUrl = URL.createObjectURL(file);

    previewImage.src = previewUrl;

    previewName.textContent = file.name;

    previewSize.textContent =
      `${(file.size / 1024).toFixed(0)} KB`;

    uploadMain.textContent = "Screenshot selected";

    uploadSub.textContent =
      "You can remove it and choose another image.";

    preview.hidden = false;

    message.textContent = "";

    delete message.dataset.state;
  });

  // Remove the selected screenshot.
  removeImage.addEventListener("click", clearPreview);

  // Convert screenshot to Base64.
  const readBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const result = String(reader.result || "");

        const comma = result.indexOf(",");

        if (comma < 0) {
          reject(
            new Error("Could not read the screenshot.")
          );
        } else {
          resolve(result.slice(comma + 1));
        }
      };

      reader.onerror = () => {
        reject(
          new Error("Could not read the screenshot.")
        );
      };

      reader.readAsDataURL(file);
    });

  // Update submission button state.
  const setSubmitting = (value: boolean) => {
    submitting = value;

    submitButton.disabled = value;

    submitButtonText.textContent = value
      ? "Submitting..."
      : "Submit team registration";
  };

  // Receive response from Google Apps Script.
window.addEventListener(
  "message",
  (event: MessageEvent<AppsScriptMessage>) => {

    // Accept the response from Google Apps Script.
    const trustedOrigin =
      event.origin === "https://script.google.com" ||
      event.origin.endsWith(".googleusercontent.com");

    if (!trustedOrigin) {
      return;
    }

    const data = event.data;

    if (
      !data ||
      data.source !== "syntax-registration" ||
      !submitting
    ) {
      return;
    }

    // Ignore responses belonging to another submission.
    if (
      data.registrationId &&
      data.registrationId !== pendingRegistrationId
    ) {
      return;
    }

    window.clearTimeout(responseTimer);

    setSubmitting(false);

    pendingRegistrationId = "";

    if (data.success) {

      showMessage(
        `Registration submitted successfully. Registration ID: ${
          data.registrationId || "generated"
        }. Payment status: Pending.`,
        "success"
      );

      form.reset();

      updateTeamSize();

      setActiveStep(0);

      clearPreview();

    } else {

      showMessage(
        data.message || "Submission failed. Please try again.",
        "error"
      );

    }

  }
);

  // Handle form submission.
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (activeStep < stepPanels.length - 1) {
      if (validateStep(activeStep)) {
        setActiveStep(activeStep + 1);
      }

      return;
    }

    if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(SCRIPT_URL)) {
      showMessage(
        "Add your deployed Google Apps Script Web App URL in registration.ts before accepting registrations.",
        "error"
      );

      return;
    }

    if (!validateStep(activeStep)) return;

    const file = screenshot.files?.[0];

    if (
      screenshot.files?.length !== 1 ||
      !file ||
      !ALLOWED_TYPES.includes(file.type) ||
      file.size > MAX_FILE_SIZE
    ) {
      showMessage(
        "Upload a PNG, JPG or WEBP screenshot of 2 MB or less.",
        "error"
      );

      return;
    }

    try {
      setSubmitting(true);

      message.textContent = "Preparing your registration...";

      delete message.dataset.state;

      const values = new FormData(form);

      const contact = String(
        values.get("leaderContact") || ""
      ).trim();

      if (!/^[0-9]{10}$/.test(contact)) {
        throw new Error(
          "Enter a valid 10-digit team leader contact number."
        );
      }

      const selectedTeamSize = Number(
        values.get("teamSize")
      );

      const payload: RegistrationPayload = {
        registrationId: crypto.randomUUID(),

        teamSize: selectedTeamSize,
        teamName: String(values.get("teamName") || "").trim(),

        member1: String(
          values.get("member1") || ""
        ).trim(),

        member2: String(
          values.get("member2") || ""
        ).trim(),

        member3: String(
          values.get("member3") || ""
        ).trim(),

        member4: String(values.get("member4") || "").trim(),

        hostel1: String(
          values.get("hostel1") || ""
        ).trim(),

        hostel2: String(
          values.get("hostel2") || ""
        ).trim(),

        hostel3: String(
          values.get("hostel3") || ""
        ).trim(),

        hostel4: String(values.get("hostel4") || "").trim(),

        room1: String(values.get("room1") || "").trim(),
        room2: String(values.get("room2") || "").trim(),
        room3: String(values.get("room3") || "").trim(),
        room4: String(values.get("room4") || "").trim(),

        year1: yearInputs.find((input) => input.name === "year1")?.value || "",
        year2: yearInputs.find((input) => input.name === "year2")?.value || "",
        year3: yearInputs.find((input) => input.name === "year3")?.value || "",
        year4: yearInputs.find((input) => input.name === "year4")?.value || "",

        gender1: genderInputs.find((input) => input.name === "gender1")?.value || "",
        gender2: genderInputs.find((input) => input.name === "gender2")?.value || "",
        gender3: genderInputs.find((input) => input.name === "gender3")?.value || "",
        gender4: genderInputs.find((input) => input.name === "gender4")?.value || "",

        year: values.get("allFirstYear") === "yes" ? "1st Year" : "Other",
        allFirstYear: String(values.get("allFirstYear") || ""),

        leaderName: String(
          values.get("leaderName") || ""
        ).trim(),

        leaderEmail: String(
          values.get("leaderEmail") || ""
        ).trim(),

        leaderContact: contact,

        transactionId: String(
          values.get("transactionId") || ""
        ).trim(),

        screenshotName: file.name,

        screenshotMimeType: file.type,

        screenshotBase64: await readBase64(file)
      };
      pendingRegistrationId = payload.registrationId;
      // Create a hidden form to submit data to Apps Script.
      const postForm = document.createElement("form");

      postForm.method = "POST";

      postForm.action = SCRIPT_URL;

      postForm.target = "appsScriptFrame";

      postForm.style.display = "none";

      const input = document.createElement("input");

      input.type = "hidden";

      input.name = "payload";

      input.value = JSON.stringify(payload);

      postForm.appendChild(input);

      document.body.appendChild(postForm);

      postForm.submit();

      postForm.remove();

      message.textContent =
        "Submitting your details. Please keep this page open...";

      // Handle missing response.
      responseTimer = window.setTimeout(() => {
        if (submitting) {
          setSubmitting(false);
          pendingRegistrationId = "";

          showMessage(
            "No response received. Check your connection. If the row was already added, do not resubmit with the same transaction number.",
            "error"
          );
        }
      }, 60000);

    } catch (error) {
      setSubmitting(false);
      pendingRegistrationId = "";
      showMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
        "error"
      );
    }
  });
}
