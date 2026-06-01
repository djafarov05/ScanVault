const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 6;

export const isValidEmail = (value: string): boolean => EMAIL_PATTERN.test(value.trim());

export const isPasswordLongEnough = (value: string): boolean => value.length >= MIN_PASSWORD_LENGTH;

export const isPasswordConfirmationMatching = (
  password: string,
  confirmation: string,
  options?: { allowEmptyConfirmation?: boolean },
): boolean => {
  if (options?.allowEmptyConfirmation && confirmation.length === 0) {
    return true;
  }

  return password === confirmation;
};
