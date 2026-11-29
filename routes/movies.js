const express = require("express");
const router = express.Router();
const validateMovieId = require("../middleware/validateMovieId");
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
router.post("/", addMovie);
router.put("/:id", validateMovieId, replaceMovie);
router.patch("/:id", validateMovieId, updateMovie);
router.delete("/:id", validateMovieId, deleteMovie);

module.exports = router;