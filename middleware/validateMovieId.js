function validateMovieId(req, res, next) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: { code: "INVALID_ID", message: "id must be a positive integer" } });
  }

  res.locals.movieId = id;
  next();
}

module.exports = validateMovieId;

function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      code: "ROUTE_NOT_FOUND",
      message: "The requested route does not exist"
    }
  });
}

module.exports = notFoundHandler;

function errorHandler(err, req, res, next) {
  console.error(err);

  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected server error occurred"
    }
  });
}

module.exports = errorHandler;