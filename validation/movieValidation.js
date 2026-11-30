const Joi = require("joi");

const maximumYear = new Date().getFullYear() + 5;

const title = Joi.string().trim().min(1).max(200);
const director = Joi.string().trim().min(1).max(200);
const year = Joi.number().integer().min(1888).max(maximumYear);

const movieCreateSchema = Joi.object({
  title: title.required(),
  director: director.required(),
  year: year.required()
}).unknown(false);

const movieUpdateSchema = Joi.object({
  title: title,
  director: director,
  year: year
}).min(1).unknown(false);

module.exports = {
  movieCreateSchema,
  movieUpdateSchema
};