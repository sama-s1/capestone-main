import express from 'express';
import { recipeStore } from '../store.js';

const router = express.Router();
const validCategories = new Set(['breakfast', 'lunch', 'dinner', 'dessert', 'drinks']);
const validCuisines = new Set([
  'middle-eastern',
  'mediterranean',
  'east-asian',
  'south-southeast-asian',
  'european',
  'latin-american',
  'african',
]);
const validTemperatures = new Set(['hot', 'cold', 'both']);

function validationError(body) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return 'Request body must be a JSON object';
  }

  if (body.estimatedTime !== undefined && typeof body.estimatedTime !== 'string') {
    return 'Estimated total time must be text';
  }
  if (typeof body.estimatedTime === 'string' && body.estimatedTime.length > 100) {
    return 'Estimated total time must be 100 characters or fewer';
  }

  if (typeof body.name !== 'string' || body.name.trim() === '') {
    return 'Name is required';
  }
  if (body.name.length > 100) {
    return 'Name must be 100 characters or fewer';
  }

  if (typeof body.cuisine !== 'string' || body.cuisine.trim() === '') {
    return 'Cuisine is required';
  }
  if (!validCuisines.has(body.cuisine)) {
    return 'Unsupported recipe cuisine';
  }

  if (typeof body.category !== 'string' || body.category.trim() === '') {
    return 'Category is required';
  }
  if (!validCategories.has(body.category)) {
    return 'Unsupported recipe category';
  }

  if (body.category === 'drinks') {
    if (typeof body.temperature !== 'string' || body.temperature.trim() === '') {
      return 'Serving temperature is required for drinks';
    }
    if (!validTemperatures.has(body.temperature)) {
      return 'Unsupported drink serving temperature';
    }
    if (body.temperature === 'both') {
      for (const field of ['hotSteps', 'coldSteps']) {
        if (typeof body[field] !== 'string' || body[field].trim() === '') {
          return `${field === 'hotSteps' ? 'Hot' : 'Cold'} steps are required for drinks served both ways`;
        }
        if (body[field].length > 5000) {
          return `${field === 'hotSteps' ? 'Hot' : 'Cold'} steps must be 5000 characters or fewer`;
        }
      }
    }
  }

  if (typeof body.ingredients !== 'string' || body.ingredients.trim() === '') {
    return 'Ingredients is required';
  }
  if (body.ingredients.length > 2000) {
    return 'Ingredients must be 2000 characters or fewer';
  }

  if (typeof body.steps !== 'string' || body.steps.trim() === '') {
    return 'Steps is required';
  }
  if (body.steps.length > 5000) {
    return 'Steps must be 5000 characters or fewer';
  }

  return null;
}

function normalizeEstimatedTime(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : 'not set';
}

router.get('/', (req, res) => {
  const { category, cuisine, temperature } = req.query;

  if (category !== undefined && !validCategories.has(category)) {
    return res.status(400).json({ error: 'Unsupported recipe category' });
  }
  if (cuisine !== undefined && !validCuisines.has(cuisine)) {
    return res.status(400).json({ error: 'Unsupported recipe cuisine' });
  }
  if (temperature !== undefined && !['hot', 'cold'].includes(temperature)) {
    return res.status(400).json({ error: 'Unsupported drink serving temperature' });
  }

  const recipes = recipeStore.getAll().filter((recipe) => {
    const matchesCategory = category === undefined || recipe.category === category;
    const matchesCuisine = cuisine === undefined || recipe.cuisine === cuisine;
    const matchesTemperature = temperature === undefined
      || (recipe.category === 'drinks'
        && (recipe.temperature === temperature || recipe.temperature === 'both'));
    return matchesCategory && matchesCuisine && matchesTemperature;
  });

  return res.status(200).json(recipes);
});

router.post('/', (req, res) => {
  const error = validationError(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const recipe = recipeStore.create({
    name: req.body.name,
    estimatedTime: normalizeEstimatedTime(req.body.estimatedTime),
    cuisine: req.body.cuisine,
    category: req.body.category,
    ingredients: req.body.ingredients,
    steps: req.body.steps,
    ...(req.body.category === 'drinks'
      ? {
          temperature: req.body.temperature,
          ...(req.body.temperature === 'both'
            ? { hotSteps: req.body.hotSteps, coldSteps: req.body.coldSteps }
            : {}),
        }
      : {}),
    createdAt: new Date().toISOString(),
  });

  return res.status(201).json(recipe);
});

router.put('/:id', (req, res) => {
  const existing = recipeStore.getById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  const error = validationError(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const changes = {
    name: req.body.name,
    estimatedTime: normalizeEstimatedTime(req.body.estimatedTime),
    cuisine: req.body.cuisine,
    category: req.body.category,
    ingredients: req.body.ingredients,
    steps: req.body.steps,
  };
  if (req.body.category === 'drinks') {
    changes.temperature = req.body.temperature;
    changes.hotSteps = req.body.temperature === 'both' ? req.body.hotSteps : null;
    changes.coldSteps = req.body.temperature === 'both' ? req.body.coldSteps : null;
  } else if (existing.category === 'drinks') {
    changes.temperature = null;
    changes.hotSteps = null;
    changes.coldSteps = null;
  }

  const recipe = recipeStore.update(req.params.id, changes);

  return res.status(200).json(recipe);
});

router.delete('/:id', (req, res) => {
  const removed = recipeStore.remove(req.params.id);

  if (!removed) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  return res.status(204).send();
});

router.get('/:id', (req, res) => {
  const recipe = recipeStore.getById(req.params.id);

  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  return res.status(200).json(recipe);
});

export default router;
