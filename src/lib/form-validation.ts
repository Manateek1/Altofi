export function focusFirstInvalidField(form: HTMLFormElement) {
  // React commits the validation attributes and descriptions after the submit handler.
  requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
}

export function hasValidEmail(form: HTMLFormElement) {
  const email = form.elements.namedItem('email')
  return email instanceof HTMLInputElement && email.validity.valid
}
