const express = require ("express");
const morgan = require ("morgan");  
const app = express();

app.use(express.json());

let movies = [
  { id: 1, title: "Inception", director: "Christopher Nolan", year: 2010, genre: "Sci-Fi" },
  { id: 2, title: "The Matrix", director: "The Wachowskis", year: 1999, genre: "Sci-Fi" },
  { id: 3, title: "Parasite", director: "Bong Joon-ho", year: 2019, genre: "Thriller" }
];

let nextId = 4;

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

  if (!partial && body.genre === undefined) {
    errors.push("genre is required");
  }

  if (
    body.genre !== undefined &&
    (typeof body.genre !== "string" || body.genre.trim().length === 0)
  ) {
    errors.push("genre must be a non-empty string");
  }
  return errors;
}

function simpleLogger(req, res, next) {
  console.log(req.method, req.originalUrl);
  next();
}

//app.use(simpleLogger);
app.use(morgan("dev"));

app.get("/movies", (req, res) => {
    let result = [...movies];
//filter movies by genre
    if(req.query.genre !== undefined){
      result = result.filter((m) => m.genre.toLowerCase() === req.query.genre.toLowerCase());
    }
//sorts films according to their years and titles
    if(req.query.minYear !== undefined){
      const minYear = Number(req.query.minYear);
      if(!Number.isInteger(minYear)){
        return res.status(400).json({error: {code: "INVALID_QUERY_PARAMETER", message: "minYear must be an integer"}});
      }
      result = result.filter((m) => m.year >=minYear);
    }
    if (req.query.sort !== undefined){
      if(req.query.sort === "year"){
        result.sort((a,b) => a.year - b.year);
      }else if(req.query.sort === "title"){
        result.sort((a,b) => a.title.localeCompare(b.title));
      }else{
        return res.status(400).json({error: {code: "INVALID_QUERY_PARAMETER", message: "sort must be year or title"}}); 
      }
    }
    res.status(200).json(result);
});

app.get("/movies/:id", (req, res) => {
    const movie = movies.find((m) => m.id === Number(req.params.id));
    
    if(!movie){
        return res.status(404).json({error: {code: "MOVIE_NOT_FOUND", message: "Movie not found"}});
    }

    res.status(200).json(movie);
});

app.post("/movies", (req, res) => {
    const body = req.body || {};
    const errors = validateMovie(body);

    if(errors.length > 0){
        return res.status(400).json({error: {code: "VALIDATION_ERROR", message: "Movie data is  invalid", details: errors}});
    }

    const movie = {id: nextId++,title: body.title,genre: body.genre,year: body.year};
    movies.push(movie);
    res.status(201).json(movie);
})

app.put("/movies/:id", (req, res) => {
    const movie = movies.find((y) => y.id === Number(req.params.id));

    if(!movie){
        return res.status(404).json({error: {code: "MOVIE_NOT_FOUND", message: "Movie not found"}});
    }
    const body = req.body || {};
    const errors = validateMovie(body);

    if(errors.length > 0){
        return res.status(400).json({error: {code: "VALIDATION_ERROR", message: "Movie data is  invalid", details: errors}});
    }

    movie.title = body.title;
    movie.year = body.year;
    movie.genre = body.genre;

    res.status(200).json(movie);
    
});
app.patch("/movies/:id", (req, res) => {
    const movie = movies.find((y) => y.id === Number(req.params.id));
    const body = req.body || {};
    const errors = validateMovie(body, true);    

    if(!movie){
        return res.status(404).json({error: {code: "MOVIE_NOT_FOUND", message: "Movie not found"}});
    }
    if(errors.length > 0){
        return res.status(400).json({error: {code: "VALIDATION_ERROR", message: "Movie data is  invalid", details: errors}});
    }
    if(body.title !== undefined) movie.title = body.title;
    if(body.year !== undefined) movie.year = body.year;
    if(body.genre !== undefined) movie.genre = body.genre;

    res.status(200).json(movie);
    
});
app.delete("/movies/:id", (req, res) => {
    const index = movies.findIndex((b) => b.id === Number(req.params.id)); 

    if (index === -1){
      return res.status(404).json({ error: { code: "MOVIE_NOT_FOUND", message: "Movie not found" } });
    }
    movies.splice(index, 1);
    res.status(204).send();
});
app.use((req, res) => {
  res.status(404).json({
    error: {
      code: "ROUTE_NOT_FOUND",
      message: "The requested route does not exist"
    }
  });
});
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected server error occurred"
    }
  });
});
app.listen(3000);