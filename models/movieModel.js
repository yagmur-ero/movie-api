const pool = require("../db");

const sortColumns = {
  id: "id",
  year: "release_year",
  title: "title"
};

const allowedFields = {
  title: "title",
  director: "director",
  year: "release_year"
};

async function findAll(filters) {
  const conditions = [];
  const values = [];

  if (filters.director !== undefined) {
    values.push(filters.director);
    conditions.push(`LOWER(director) = LOWER($${values.length})`);
  }

  if (filters.year !== undefined) {
    values.push(filters.year);
    conditions.push(`release_year = $${values.length}`);
  }

  let sql = "SELECT id, title, director, release_year AS year FROM movies";
  if (conditions.length > 0) {
    sql += " WHERE " + conditions.join(" AND ");
  }
  sql += ` ORDER BY ${sortColumns[filters.sortBy]}`;

  const result = await pool.query(sql, values);
  return result.rows;
}

async function findById(id) {
  const result = await pool.query(
    "SELECT id, title, director, release_year AS year FROM movies WHERE id = $1",
    [id]
  );
  return result.rows[0] || null;
}

async function create(movie) {
  const result = await pool.query(
    `INSERT INTO movies (title, director, release_year)
     VALUES ($1, $2, $3)
     RETURNING id, title, director, release_year AS year`,
    [movie.title, movie.director, movie.year]
  );
  return result.rows[0];
}

async function replace(id, movie) {
  const result = await pool.query(
    `UPDATE movies
     SET title = $1, director = $2, release_year = $3
     WHERE id = $4
     RETURNING id, title, director, release_year AS year`,
    [movie.title, movie.director, movie.year, id]
  );
  return result.rows[0] || null;
}

async function update(id, updates) {
  const setClauses = [];
  const values = [];

  for (const key in allowedFields) {
    if (updates[key] !== undefined) {
      values.push(updates[key]);
      setClauses.push(`${allowedFields[key]} = $${values.length}`);
    }
  }

  values.push(id);
  const sql = `
    UPDATE movies
    SET ${setClauses.join(", ")}
    WHERE id = $${values.length}
    RETURNING id, title, director, release_year AS year
  `;

  const result = await pool.query(sql, values);
  return result.rows[0] || null;
}

async function remove(id) {
  const result = await pool.query(
    "DELETE FROM movies WHERE id = $1 RETURNING id",
    [id]
  );
  return result.rows.length > 0;
}

module.exports = {
  findAll,
  findById,
  create,
  replace,
  update,
  remove
};