const movieModel = require("../models/movieModel");

function validateMovie(body, partial = false) {
  const errors = [];
  const maximumYear = new Date().getFullYear() + 5;

  if (!partial && body.title === undefined) {
    errors.push("title is required");
  }

  if (
    body.title !== undefined &&
    (typeof body.title !== "string" || body.title.trim().length === 0)
  ) {
    errors.push("title must be a non-empty string");
  }

  if (!partial && body.year === undefined) {
    errors.push("year is required");
  }

  if (
    body.year !== undefined &&
    (
      !Number.isInteger(body.year) ||
      body.year < 1888 ||
      body.year > maximumYear
    )
  ) {
    errors.push("year must be a valid integer");
  }

  if (!partial && body.director === undefined) {
    errors.push("director is required");
  }

  if (
    body.director !== undefined &&
    (typeof body.director !== "string" || body.director.trim().length === 0)
  ) {
    errors.push("director must be a non-empty string");
  }
  return errors;
}

async function getMovies(req, res, next) {
  const filters = {};

  if (req.query.director !== undefined) {
    filters.director = req.query.director;
  }

  if (req.query.year !== undefined) {
    const year = Number(req.query.year);
    if (!Number.isInteger(year)) {
      return res.status(400).json({ error: { code: "INVALID_QUERY_PARAMETER", message: "year must be an integer" } });
    }
    filters.year = year;
  }

  const sortBy = req.query.sortBy || "id";
  if (!["id", "year", "title"].includes(sortBy)) {
    return res.status(400).json({ error: { code: "INVALID_QUERY_PARAMETER", message: "sortBy must be id, year or title" } });
  }
  filters.sortBy = sortBy;

  try {
    const movies = await movieModel.findAll(filters);
    res.json(movies);
  } catch (error) {
    next(error);
  }
}

async function getMovieById(req, res, next) {
    const id = res.locals.movieId;

  try {
    const movie = await movieModel.findById(id);
    if (movie === null) {
      return res.status(404).json({ error: { code: "MOVIE_NOT_FOUND", message: "Movie not found" } });
    }
    res.json(movie);
  } catch (error) {
    next(error);
  }
}

async function addMovie(req, res, next) {
  const body = req.body || {};
  const errors = validateMovie(body);
  if (errors.length > 0) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Movie data is invalid", details: errors } });
  }

  try {
    const movie = await movieModel.create(body);
    res.location(`/movies/${movie.id}`);
    res.status(201).json(movie);
  } catch (error) {
    next(error);
  }
}

async function replaceMovie(req, res, next) {
  const id = parseId(req);
  if (id === null) {
    return res.status(400).json({ error: { code: "INVALID_ID", message: "id must be a positive integer" } });
  }

  const body = req.body || {};
  const errors = validateMovie(body);
  if (errors.length > 0) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Movie data is invalid", details: errors } });
  }

  try {
    const movie = await movieModel.replace(id, body);
    if (movie === null) {
      return res.status(404).json({ error: { code: "MOVIE_NOT_FOUND", message: "Movie not found" } });
    }
    res.json(movie);
  } catch (error) {
    next(error);
  }
}

async function updateMovie(req, res, next) {
  const id = parseId(req);
  if (id === null) {
    return res.status(400).json({ error: { code: "INVALID_ID", message: "id must be a positive integer" } });
  }

  const body = req.body || {};
  const errors = validateMovie(body, true);
  if (errors.length > 0) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Movie data is invalid", details: errors } });
  }

  if (body.title === undefined && body.director === undefined && body.year === undefined) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "At least one of title, director or year is required" } });
  }

  try {
    const movie = await movieModel.update(id, body);
    if (movie === null) {
      return res.status(404).json({ error: { code: "MOVIE_NOT_FOUND", message: "Movie not found" } });
    }
    res.json(movie);
  } catch (error) {
    next(error);
  }
}

async function deleteMovie(req, res, next) {
  const id = parseId(req);
  if (id === null) {
    return res.status(400).json({ error: { code: "INVALID_ID", message: "id must be a positive integer" } });
  }

  try {
    const deleted = await movieModel.remove(id);
    if (!deleted) {
      return res.status(404).json({ error: { code: "MOVIE_NOT_FOUND", message: "Movie not found" } });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMovies,
  getMovieById,
  addMovie,
  replaceMovie,
  updateMovie,
  deleteMovie
};