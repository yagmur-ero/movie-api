const express = require("express");
const router = express.Router();
const {
  getMovies,
  getMovieById,
  addMovie,
  replaceMovie,
  updateMovie,
  deleteMovie
} = require("../controllers/movieController");

router.get("/", getMovies);
router.get("/:id", getMovieById);
router.post("/", addMovie);
router.put("/:id", replaceMovie);
router.patch("/:id", updateMovie);
router.delete("/:id", deleteMovie);

module.exports = router;