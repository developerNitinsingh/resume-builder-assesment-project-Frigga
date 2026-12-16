export default function getApiErrorMessage(error) {
  const response = error.response?.data;
  const fieldError = (
    Array.isArray(response?.errors) ? response.errors : []
  ).find((item) => typeof item.message === "string");

  return (
    fieldError?.message ||
    response?.message ||
    error.message ||
    "Something went wrong. Please try again."
  );
}
