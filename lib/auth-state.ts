export type AuthFormState = {
  error: string | null;
  confirmation: { name: string; email: string } | null;
};

export const initialAuthState: AuthFormState = {
  error: null,
  confirmation: null,
};
