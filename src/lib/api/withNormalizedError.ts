import axios from "axios";

const NETWORK_ERROR_MESSAGE =
  "Нет связи с сервером. Проверьте интернет и попробуйте снова.";
const FALLBACK_ERROR_MESSAGE = "Что-то пошло не так. Попробуйте снова.";

// Unwraps the backend's `{ error: string }` body into a plain Error message
// and replaces raw English axios messages (e.g. "Network Error", timeouts)
// with user-friendly Russian text.
export async function withNormalizedError<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (!error.response) {
        throw new Error(NETWORK_ERROR_MESSAGE);
      }

      const message = (error.response.data as { error?: string } | undefined)
        ?.error;
      throw new Error(message || FALLBACK_ERROR_MESSAGE);
    }
    throw error;
  }
}
