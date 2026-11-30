const express = require("express");
const router = express.Router();
const validateMovieId = require("../middleware/validateMovieId");
const validateMovie = require("../middleware/validateMovie");
const { movieCreateSchema, movieUpdateSchema } = require("../validation/movieValidation");
const {
  getMovies,
  getMovieById,
  addMovie,
  replaceMovie,
  updateMovie,
  deleteMovie
} = require("../controllers/movieController");

router.get("/", getMovies);
router.get("/:id", validateMovieId, getMovieById);
router.post("/", validateMovie(movieCreateSchema), addMovie);
router.put("/:id", validateMovieId, validateMovie(movieCreateSchema), replaceMovie);
router.patch("/:id", validateMovieId, validateMovie(movieUpdateSchema), updateMovie);
router.delete("/:id", validateMovieId, deleteMovie);

module.exports = router;