require("dotenv").config();  
const express = require ("express");
const morgan = require ("morgan"); 
const pool = require("./db");  
const app = express();

app.use(express.json());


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

function simpleLogger(req, res, next) {
  console.log(req.method, req.originalUrl);
  next();
}

//app.use(simpleLogger);
app.use(morgan("dev"));

app.get("/movies", async(req, res, next) => {
  const conditions = [];
  const values = [];

  if (req.query.director !== undefined) {
    values.push(req.query.director);
    conditions.push(`LOWER(director) = LOWER($${values.length})`);
  }

  if (req.query.year !== undefined) {
    const year = Number(req.query.year);
    if (!Number.isInteger(year)) {
      return res.status(400).json({ error: { code: "INVALID_QUERY_PARAMETER", message: "year must be an integer" } });
    }
    values.push(year);
    conditions.push(`release_year = $${values.length}`);
  }

  const sortColumns = {
    id: "id",
    year: "release_year",
    title: "title"
  };
  const sortBy = req.query.sortBy || "id";
  const sortColumn = sortColumns[sortBy];
  if (sortColumn === undefined) {
    return res.status(400).json({ error: { code: "INVALID_QUERY_PARAMETER", message: "sortBy must be id, year or title" } });
  }

  let sql = "SELECT id, title, director, release_year AS year FROM movies";
  if (conditions.length > 0) {
    sql += " WHERE " + conditions.join(" AND ");
  }
  sql += ` ORDER BY ${sortColumn}`;

  try {
    const result = await pool.query(sql, values);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

app.get("/movies/:id", async(req, res, next) => {
  const id = Number(req.params.id);

  if(!Number.isInteger(id) || id< 1){
    return res.status(400).json({ error: { code: "INVALID_ID", message: "id must be a positive integer"}});
  }
  try{
    const result = await pool.query(
      "SELECT id, title, director, release_year AS year FROM movies WHERE id = $1",
      [id]
    );
    if(result.rows.length== 0){
      return res.status(404).json({error: {code: "MOVIE_NOT_FOUND", message: "Movie not found"}});
    }
    res.json(result.rows[0]);
  }catch(error){
    next (error);
  }
});

app.post("/movies", async(req, res, next) => {
    const body = req.body || {};
    const errors = validateMovie(body);

    if(errors.length > 0){
        return res.status(400).json({error: {code: "VALIDATION_ERROR", message: "Movie data is  invalid", details: errors}});
    }
    try {
    const result = await pool.query(
      `INSERT INTO movies (title, director, release_year)
       VALUES ($1, $2, $3)
       RETURNING id, title, director, release_year AS year`, 
       [body.title, body.director, body.year]    
    );
    res.status(201).json(result.rows[0]);  
    } catch (error) {
      next(error);
  }
});

app.put("/movies/:id", async(req, res, next) => {
    const id = Number(req.params.id);

    if(!Number.isInteger(id) || id<1){
        return res.status(400).json({error: {code: "INVALID_ID", message: "id must be a positive integer"}});
    }
    const body = req.body || {};
    const errors = validateMovie(body);

    if(errors.length > 0){
        return res.status(400).json({error: {code: "VALIDATION_ERROR", message: "Movie data is  invalid", details: errors}});
    }

    try{
      const result = await pool.query(
        `UPDATE movies
        SET title = $1, director = $2, release_year = $3
        WHERE id = $4
        RETURNING id, title, director, release_year AS year`,

        [body.title, body.director, body.year, id]
      );

      if (result.rows.length == 0){
        return res.status(404).json({error: {code: "MOVIE_NOT_FOUND", message: "Movie not found"}});
      }

      res.json(result.rows[0]);
    } catch(error){
      next(error);
    }
    
});
app.patch("/movies/:id", async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: { code: "INVALID_ID", message: "id must be a positive integer" } });
  }

  const body = req.body || {};
  const errors = validateMovie(body, true);
  if (errors.length > 0) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Movie data is invalid", details: errors } });
  }

  const allowedFields = {
    title: "title",
    director: "director",
    year: "release_year"
  };

  const setClauses = [];
  const values = [];

  for (const key in allowedFields) {
    if (body[key] !== undefined) {
      values.push(body[key]); 
      setClauses.push(`${allowedFields[key]} = $${values.length}`);
    }
  }

  if (setClauses.length === 0) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "At least one of title, director or year is required" } });
  }

  values.push(id);
  const sql = `
    UPDATE movies
    SET ${setClauses.join(", ")}
    WHERE id = $${values.length}
    RETURNING id, title, director, release_year AS year
  `;

  try {
    const result = await pool.query(sql, values);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: { code: "MOVIE_NOT_FOUND", message: "Movie not found" } });
    }
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});
app.delete("/movies/:id", async(req, res, next) => {
    const id = Number(req.params.id);   

    if(!Number.isInteger(id) || id<1){
        return res.status(400).json({error: {code: "INVALID_ID", message: "id must be a positive integer"}});
    }
    try{
      const result = await pool.query(
          "DELETE FROM movies WHERE id = $1 RETURNING id",
          [id]
      );

      if(result.rows.length === 0){
        return res.status(404).json({error: {code: "MOVIE_NOT_FOUND", message: "Movie not found"}});
      }
      res.status(204).send();
    } catch(error){
      next(error);
    }
});
app.get("/health/database", async (req, res, next) => { 
  try{
    const result = await pool.query(
      "SELECT NOW() AS database_time"
    );
    res.json({
      status: "ok",
      databaseTime: result.rows[0].database_time
    });
  }catch (error){
    next(error);
  }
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
app.listen(process.env.PORT);