function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Broken JSON sent by the client
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body is not valid JSON." });
  }
  // MongoDB: unique field already used (for example the email)
  if (err.code === 11000) {
    return res.status(409).json({ message: "This value is already in use." });
  }
  // Mongoose: a field broke the schema rules
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: Object.values(err.errors)[0].message });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server." });
}

module.exports = { notFound, errorHandler };
