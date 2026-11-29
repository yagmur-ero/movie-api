from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()

movies = [
  { "id": 1, "title": "Inception", "director": "Christopher Nolan", "year": 2010, "genre": "Sci-Fi" },
  { "id": 2, "title": "The Matrix", "director": "The Wachowskis", "year": 1999, "genre": "Sci-Fi" },
  { "id": 3, "title": "Parasite", "director": "Bong Joon-ho", "year": 2019, "genre": "Thriller" }
]
next_id = 4

class MovieCreate(BaseModel):
    title: str
    director: str
    year: int
    genre: str

@app.get("/movies")
def get_movies(min_year: int | None = None):
    result = movies
    if min_year is not None:
        result = [movie for movie in result if movie["year"] >= min_year]
    return result

@app.get("/movies/{movie_id}")
def get_movie(movie_id: int):
    for movie in movies:
        if movie["id"] == movie_id:
            return movie
    raise HTTPException(status_code=404, detail="Movie not found")

@app.post("/movies", status_code=201)
def create_movie(movie: MovieCreate):
    global next_id
    new_movie = {"id": next_id, "title": movie.title, "director": movie.director, "year": movie.year, "genre": movie.genre}
    next_id += 1
    movies.append(new_movie)
    return new_movie

@app.put("/movies/{movie_id}")
def replace_movie(movie_id: int, movie: MovieCreate):
    for b in movies:
        if b["id"] == movie_id:
            b["title"] = movie.title
            b["director"] = movie.director
            b["year"] = movie.year
            b["genre"] = movie.genre
            return b
    raise HTTPException(status_code= 404, detail="Movie not found")

class MovieUpdate(BaseModel):
    title: str | None = None
    director: str | None = None
    year: int | None = None
    genre: str | None = None

@app.patch("/movies/{movie_id}")
def update_movie(movie_id: int, movie: MovieUpdate):
    for b in movies:
        if b["id"] == movie_id:
            changes = movie.model_dump(exclude_unset = True)
            b.update(changes)
            return b
    raise HTTPException(status_code=404, detail="Movie not found")

@app.delete("/movies/{movie_id}", status_code=204)
def delete_movie(movie_id: int):
    for b in movies:
        if b["id"] == movie_id:
            movies.remove(b)
            return
    raise HTTPException(status_code=404, detail="Movie not found")

