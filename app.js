require("dotenv").config();  
const express = require ("express");
const morgan = require ("morgan"); 
const pool = require("./db");  
const movieRouter = require("./routes/movies");
const notFoundHandler = require("./middleware/notFoundHandler");
const errorHandler = require("./middleware/errorHandler");
const app = express();

app.use(express.json());

function simpleLogger(req, res, next) {
  console.log(req.method, req.originalUrl);
  next();
}

//app.use(simpleLogger);
app.use(morgan("dev"));
app.use("/movies", movieRouter);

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
app.use(notFoundHandler);
app.use(errorHandler);
app.listen(process.env.PORT);