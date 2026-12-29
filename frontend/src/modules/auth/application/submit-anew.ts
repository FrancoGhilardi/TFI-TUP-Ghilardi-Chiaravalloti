import type { BaseSyntheticEvent } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";

interface ResettableMutation<Values> {
  mutate: (values: Values) => void;
  reset: () => void;
}

/**
 * Submits the form after clearing the API's last answer. Without it, a refusal from a previous
 * attempt stays on screen when the browser's checks stop the new one before it reaches the API.
 */
export const submitAnew =
  <Values extends FieldValues>(form: UseFormReturn<Values>, mutation: ResettableMutation<Values>) =>
  (event?: BaseSyntheticEvent) => {
    mutation.reset();
    return form.handleSubmit((values) => mutation.mutate(values))(event);
  };
