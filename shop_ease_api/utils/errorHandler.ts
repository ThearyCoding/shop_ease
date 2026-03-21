export const handleValidationError = (error: any) => {
  if (error.name === "ValidationError") {
    return Object.values(error.errors).map((err: any) => ({
      field: err.path,
      message: err.message,
    }));
  }

  return null;
};
