const form = document.querySelector("#registration-form");
const dialog = document.querySelector("#confirmation-dialog");
const confirmSubmit = document.querySelector("#confirm-submit");
const errorSummary = document.querySelector("#error-summary");
const errorList = document.querySelector("#error-list");

/** Valida que el campo tenga contenido. */
function validateRequired(value) {
  return value.trim().length > 0;
}

/** Valida el formato básico del nombre de usuario. */
function validateIdentifier(value) {
  return /^[a-zA-Z0-9._-]+$/.test(value.trim());
}

/** Valida DNI español: 8 dígitos y letra correspondiente. */
function validateDni(value) {
  const dni = value.trim().toUpperCase();
  const [, number, letter] = dni.match(/^(\d{8})([A-Z])$/) || [];
  if (!number) return false;

  const letters = "TRWAGMYFPDXBNJZSQVHLCKE";
  return letters[Number(number) % 23] === letter;
}

/** Valida NIE: X, Y o Z, siete dígitos y letra correspondiente. */
function validateNie(value) {
  const nie = value.trim().toUpperCase();
  const [, prefix, number, letter] = nie.match(/^([XYZ])(\d{7})([A-Z])$/) || [];
  if (!prefix) return false;

  const prefixNumber = { X: "0", Y: "1", Z: "2" }[prefix];
  const letters = "TRWAGMYFPDXBNJZSQVHLCKE";
  const documentNumber = Number(prefixNumber + number);
  return letters[documentNumber % 23] === letter;
}

/** Valida el documento según el tipo seleccionado. */
function validateDocument(value, type) {
  return type === "NIE" ? validateNie(value) : validateDni(value);
}

/** Valida fecha exacta dd/mm/aaaa y devuelve si corresponde a mayor de edad. */
function validateBirthDate(value) {
  const [, dayText, monthText, yearText] = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/) || [];
  if (!dayText) return false;

  const day = Number(dayText);
  const month = Number(monthText);
  const year = Number(yearText);
  const birthDate = new Date(year, month - 1, day);
  if (birthDate.getFullYear() !== year || birthDate.getMonth() !== month - 1 || birthDate.getDate() !== day) {
    return false;
  }

  const today = new Date();
  let age = today.getFullYear() - year;
  const monthDifference = today.getMonth() - (month - 1);
  if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < day)) age--;
  return age >= 18;
}

/** Valida longitud, número y símbolo obligatorio de la contraseña. */
function validatePassword(value) {
  return value.length >= 12 && /[0-9]/.test(value) && /[!@#%^&*]/.test(value);
}

/** Valida formato de correo electrónico. */
function validateEmail(value) {
  return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/.test(value.trim());
}

/** Valida teléfono móvil español con al menos 9 dígitos y prefijo permitido. */
function validatePhone(value) {
  const phone = value.trim();
  if (/^\+/.test(phone)) {
    return /^\+(?:6|7|8|9)\d{8,}$/.test(phone);
  }
  return /^[6789]\d{8,}$/.test(phone);
}

/** Muestra o elimina el error asociado a un campo. */
function setFieldError(field, message) {
  const error = field.parentElement.querySelector(".error-message");
  field.classList.toggle("invalid", Boolean(message));
  field.setAttribute("aria-invalid", Boolean(message));
  if (error) error.textContent = message;
  return Boolean(message);
}

/** Ejecuta todas las validaciones y devuelve una lista de errores. */
function validateForm() {
  const errors = [];

  const identifier = document.querySelector("#identifier");
  const firstName = document.querySelector("#first-name");
  const firstSurname = document.querySelector("#first-surname");
  const birthDate = document.querySelector("#birth-date");
  const documentType = document.querySelector("#document-type");
  const documentNumber = document.querySelector("#document-number");
  const password = document.querySelector("#password");
  const repeatPassword = document.querySelector("#repeat-password");
  const phone = document.querySelector("#phone");
  const email = document.querySelector("#email");
  const repeatEmail = document.querySelector("#repeat-email");
  const consent = document.querySelector("#consent");

  const checks = [
    [identifier, validateRequired(identifier.value) && validateIdentifier(identifier.value), "Nombre de usuario obligatorio válido."],
    [firstName, validateRequired(firstName.value), "Debe rellenar el campo Nombre."],
    [firstSurname, validateRequired(firstSurname.value), "Debe rellenar el campo Primer apellido."],
    [birthDate, validateBirthDate(birthDate.value), "La fecha debe tener formato dd/mm/aaaa y ser mayor de 18 años."],
    [documentNumber, validateDocument(documentNumber.value, documentType.value), documentType.value === "NIE" ? "El NIE no tiene un formato válido." : "El DNI no tiene un formato válido."],
    [password, validatePassword(password.value), "La contraseña debe tener más de 12 caracteres, un número y un símbolo !@#%^&*."],
    [repeatPassword, validatePassword(repeatPassword.value) && repeatPassword.value === password.value, "Las contraseñas deben coincidir y cumplir los requisitos."],
    [phone, validatePhone(phone.value), "El teléfono debe tener 9 dígitos como mínimo y comenzar por 6, 7, 8, 9 o +."],
    [email, validateEmail(email.value), "El correo electrónico no tiene un formato válido."],
    [repeatEmail, validateEmail(repeatEmail.value) && repeatEmail.value === email.value, "Los correos electrónicos deben coincidir y tener un formato válido."]
  ];

  for (const [field, valid, message] of checks) {
    if (setFieldError(field, valid ? "" : message)) errors.push(message);
  }

  const consentError = document.querySelector("#consent-error");
  if (!consent.checked) {
    consentError.textContent = "Debe dar su consentimiento al tratamiento de sus datos personales.";
    consent.setAttribute("aria-invalid", "true");
    errors.push("Debe dar su consentimiento, en el apartado Declaraciones.");
  } else {
    consentError.textContent = "";
    consent.setAttribute("aria-invalid", "false");
  }

  return errors;
}

/** Actualiza el rótulo y ejemplo del documento según el tipo elegido. */
function updateDocumentField() {
  const type = document.querySelector("#document-type").value;
  const number = document.querySelector("#document-number");
  const label = document.querySelector("#document-number-label");

  if (type === "NIE") {
    label.innerHTML = 'Nº de documento / IXESP <span>*</span>';
    number.placeholder = "X1234567L";
    number.maxLength = 9;
  } else {
    label.innerHTML = 'Nº de documento / IDESP <span>*</span>';
    number.placeholder = "12345678Z";
    number.maxLength = 9;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const errors = validateForm();
  errorList.innerHTML = "";

  if (errors.length > 0) {
    errorSummary.hidden = false;
    for (const message of errors) {
      const item = document.createElement("li");
      item.textContent = message;
      errorList.append(item);
    }
    errorSummary.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  errorSummary.hidden = true;
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else if (window.confirm("¿Desea enviar el formulario de registro?")) {
    submitConfirmed();
  }
});

confirmSubmit.addEventListener("click", submitConfirmed);

document.querySelector("#document-type").addEventListener("change", updateDocumentField);

function submitConfirmed() {
  if (dialog.open) dialog.close();
  document.querySelector("#success-message").hidden = false;
  document.querySelector("#success-message").scrollIntoView({ behavior: "smooth", block: "center" });
}

for (const field of form.querySelectorAll("input, select")) {
  field.addEventListener("change", () => {
    if (field.classList.contains("invalid") && field.value) validateForm();
  });
}

updateDocumentField();
