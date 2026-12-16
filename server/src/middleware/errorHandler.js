const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  const isMongooseInputError =
    err.name === "ValidationError" || err.name === "CastError";
  const statusCode =
    err.statusCode || (isMongooseInputError ? 400 : err.status) || 500;
  const message = statusCode >= 500 ? "Internal server error" : err.message;

  return res.status(statusCode).json({ message });
};

export default errorHandler;
