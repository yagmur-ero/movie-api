const movieModel = require("../models/movieModel");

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
  try {
    const movie = await movieModel.create(req.body);
    res.location(`/movies/${movie.id}`);
    res.status(201).json(movie);
  } catch (error) {
    next(error);
  }
}

async function replaceMovie(req, res, next) {
  const id = res.locals.movieId;

  try {
    const movie = await movieModel.replace(id, req.body);
    if (movie === null) {
      return res.status(404).json({ error: { code: "MOVIE_NOT_FOUND", message: "Movie not found" } });
    }
    res.json(movie);
  } catch (error) {
    next(error);
  }
}

async function updateMovie(req, res, next) {
  const id = res.locals.movieId;

  try {
    const movie = await movieModel.update(id, req.body);
    if (movie === null) {
      return res.status(404).json({ error: { code: "MOVIE_NOT_FOUND", message: "Movie not found" } });
    }
    res.json(movie);
  } catch (error) {
    next(error);
  }
}

async function deleteMovie(req, res, next) {
  const id = res.locals.movieId;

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