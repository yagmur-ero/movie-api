function validateMovieId(req, res, next) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: { code: "INVALID_ID", message: "id must be a positive integer" } });
  }

  res.locals.movieId = id;
  next();
}

module.exports = validateMovieId;
