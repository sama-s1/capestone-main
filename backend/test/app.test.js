import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { recipeStore } from '../src/store.js';

beforeEach(() => {
  recipeStore.reset();
});

test('GET /api/health returns ok', async () => {
  const response = await request(app).get('/api/health');

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok' });
});

test('unknown /api route returns a JSON 404', async () => {
  const response = await request(app).get('/api/nope');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: 'Route not found' });
});

test('broken JSON returns a JSON 400', async () => {
  const response = await request(app)
    .post('/api/health')
    .set('Content-Type', 'application/json')
    .send('{ broken');

  assert.equal(response.status, 400);
  assert.equal(typeof response.body.error, 'string');
});

test('GET /api/recipes returns all 90 recipes', async () => {
  const response = await request(app).get('/api/recipes');

  assert.equal(response.status, 200);
  assert.equal(response.body.length, 90);
});

for (const category of ['breakfast', 'lunch', 'dinner', 'dessert', 'drinks']) {
  test(`GET /api/recipes filters by ${category}`, async () => {
    const response = await request(app).get('/api/recipes').query({ category });

    assert.equal(response.status, 200);
    assert.ok(response.body.length > 0);
    assert.ok(response.body.every((recipe) => recipe.category === category));
    if (category === 'drinks') {
      assert.equal(response.body.length, 20);
    }
  });
}

test('GET /api/recipes rejects an unsupported category', async () => {
  const response = await request(app).get('/api/recipes').query({ category: 'snack' });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'Unsupported recipe category' });
});

for (const temperature of ['hot', 'cold']) {
  test(`GET /api/recipes filters drinks by ${temperature} serving temperature`, async () => {
    const response = await request(app).get('/api/recipes').query({
      category: 'drinks',
      temperature,
    });

    assert.equal(response.status, 200);
    assert.ok(response.body.length > 0);
    assert.ok(response.body.every((recipe) =>
      recipe.category === 'drinks'
      && (recipe.temperature === temperature || recipe.temperature === 'both')));
    assert.ok(response.body.some((recipe) => recipe.temperature === 'both'));
  });
}

test('GET /api/recipes combines drink temperature with category and cuisine filters', async () => {
  const response = await request(app).get('/api/recipes').query({
    category: 'drinks',
    cuisine: 'east-asian',
    temperature: 'hot',
  });

  assert.equal(response.status, 200);
  assert.ok(response.body.length > 0);
  assert.ok(response.body.every((recipe) =>
    recipe.category === 'drinks'
    && recipe.cuisine === 'east-asian'
    && ['hot', 'both'].includes(recipe.temperature)));
});

test('GET /api/recipes rejects an unsupported serving temperature', async () => {
  const response = await request(app).get('/api/recipes').query({ temperature: 'warm' });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'Unsupported drink serving temperature' });
});

for (const cuisine of [
  'middle-eastern',
  'mediterranean',
  'east-asian',
  'south-southeast-asian',
  'european',
  'latin-american',
  'african',
]) {
  test(`GET /api/recipes recognizes the ${cuisine} cuisine filter`, async () => {
    const response = await request(app).get('/api/recipes').query({ cuisine });

    assert.equal(response.status, 200);
    assert.ok(response.body.length >= 10);
    assert.ok(response.body.every((recipe) => recipe.cuisine === cuisine));
  });
}

test('GET /api/recipes rejects an unsupported cuisine', async () => {
  const response = await request(app).get('/api/recipes').query({ cuisine: 'scandinavian' });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'Unsupported recipe cuisine' });
});

test('GET /api/recipes combines cuisine and category filters', async () => {
  const response = await request(app).get('/api/recipes').query({
    cuisine: 'european',
    category: 'breakfast',
  });

  assert.equal(response.status, 200);
  assert.ok(response.body.every((recipe) =>
    recipe.cuisine === 'european' && recipe.category === 'breakfast'));
});

test('GET /api/recipes/:id returns a found recipe', async () => {
  const [seededRecipe] = recipeStore.getAll();
  const response = await request(app).get(`/api/recipes/${seededRecipe.id}`);

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, seededRecipe);
});

test('GET /api/recipes/:id returns 404 for a missing ID', async () => {
  const response = await request(app).get('/api/recipes/missing-id');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: 'Recipe not found' });
});

test('POST /api/recipes creates a valid drink with server-generated fields', async () => {
  const response = await request(app).post('/api/recipes').send({
    id: 'client-id',
    name: 'Test Recipe',
    estimatedTime: '',
    cuisine: 'east-asian',
    category: 'drinks',
    temperature: 'both',
    ingredients: 'ingredient one\ningredient two',
    steps: 'hot step one\nhot step two',
    hotSteps: 'hot step one\nhot step two',
    coldSteps: 'cold step one\ncold step two',
    createdAt: '2000-01-01T00:00:00.000Z',
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.name, 'Test Recipe');
  assert.equal(response.body.estimatedTime, 'not set');
  assert.equal(response.body.cuisine, 'east-asian');
  assert.equal(response.body.category, 'drinks');
  assert.equal(response.body.temperature, 'both');
  assert.equal(response.body.hotSteps, 'hot step one\nhot step two');
  assert.equal(response.body.coldSteps, 'cold step one\ncold step two');
  assert.equal(typeof response.body.id, 'string');
  assert.notEqual(response.body.id, '');
  assert.notEqual(response.body.id, 'client-id');
  assert.notEqual(response.body.createdAt, '2000-01-01T00:00:00.000Z');
  assert.equal(new Date(response.body.createdAt).toISOString(), response.body.createdAt);
  assert.deepEqual(recipeStore.getById(response.body.id), response.body);
});

test('POST /api/recipes stores a provided estimated total time', async () => {
  const response = await request(app).post('/api/recipes').send({
    name: 'Timed Recipe',
    estimatedTime: ' 25-35 min ',
    cuisine: 'east-asian',
    category: 'lunch',
    ingredients: 'ingredient',
    steps: 'step',
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.estimatedTime, '25-35 min');
});

test('POST /api/recipes rejects a non-text estimated total time', async () => {
  const response = await request(app).post('/api/recipes').send({
    name: 'Timed Recipe',
    estimatedTime: 30,
    cuisine: 'east-asian',
    category: 'lunch',
    ingredients: 'ingredient',
    steps: 'step',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'Estimated total time must be text' });
});

test('POST /api/recipes requires a serving temperature for drinks', async () => {
  const response = await request(app).post('/api/recipes').send({
    name: 'Test Drink',
    cuisine: 'european',
    category: 'drinks',
    ingredients: 'ingredient',
    steps: 'step',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'Serving temperature is required for drinks' });
});

test('POST /api/recipes requires separate steps for hot-and-cold drinks', async () => {
  const response = await request(app).post('/api/recipes').send({
    name: 'Test Drink',
    cuisine: 'european',
    category: 'drinks',
    temperature: 'both',
    ingredients: 'ingredient',
    steps: 'step',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, {
    error: 'Hot steps are required for drinks served both ways',
  });
});

test('POST /api/recipes rejects an unsupported drink serving temperature', async () => {
  const response = await request(app).post('/api/recipes').send({
    name: 'Test Drink',
    cuisine: 'european',
    category: 'drinks',
    temperature: 'warm',
    ingredients: 'ingredient',
    steps: 'step',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'Unsupported drink serving temperature' });
});

test('POST /api/recipes requires cold steps for hot-and-cold drinks', async () => {
  const response = await request(app).post('/api/recipes').send({
    name: 'Test Drink',
    cuisine: 'european',
    category: 'drinks',
    temperature: 'both',
    ingredients: 'ingredient',
    steps: 'hot step',
    hotSteps: 'hot step',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, {
    error: 'Cold steps are required for drinks served both ways',
  });
});

test('POST /api/recipes rejects missing fields', async () => {
  const response = await request(app).post('/api/recipes').send({});

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'Name is required' });
});

test('POST /api/recipes rejects an unsupported category', async () => {
  const response = await request(app).post('/api/recipes').send({
    name: 'Test Recipe',
    cuisine: 'european',
    category: 'snack',
    ingredients: 'ingredient',
    steps: 'step',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'Unsupported recipe category' });
});

test('POST /api/recipes rejects a missing cuisine', async () => {
  const response = await request(app).post('/api/recipes').send({
    name: 'Test Recipe',
    category: 'lunch',
    ingredients: 'ingredient',
    steps: 'step',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'Cuisine is required' });
});

test('POST /api/recipes rejects an unsupported cuisine', async () => {
  const response = await request(app).post('/api/recipes').send({
    name: 'Test Recipe',
    cuisine: 'scandinavian',
    category: 'lunch',
    ingredients: 'ingredient',
    steps: 'step',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'Unsupported recipe cuisine' });
});

test('POST /api/recipes rejects overlong fields', async () => {
  const cases = [
    ['name', 'x'.repeat(101), 'Name must be 100 characters or fewer'],
    ['ingredients', 'x'.repeat(2001), 'Ingredients must be 2000 characters or fewer'],
    ['steps', 'x'.repeat(5001), 'Steps must be 5000 characters or fewer'],
  ];

  for (const [field, value, error] of cases) {
    const body = {
      name: 'Test Recipe',
      cuisine: 'european',
      category: 'dinner',
      ingredients: 'ingredient',
      steps: 'step',
      [field]: value,
    };
    const response = await request(app).post('/api/recipes').send(body);

    assert.equal(response.status, 400);
    assert.deepEqual(response.body, { error });
  }
});

test('PUT /api/recipes/:id updates editable fields and preserves protected fields', async () => {
  const [seededRecipe] = recipeStore.getAll();
  const response = await request(app).put(`/api/recipes/${seededRecipe.id}`).send({
    id: 'replacement-id',
    name: 'Updated Pancakes',
    estimatedTime: '30-40 min',
    cuisine: 'mediterranean',
    category: 'drinks',
    temperature: 'cold',
    ingredients: 'updated ingredient',
    steps: 'updated step',
    createdAt: '2000-01-01T00:00:00.000Z',
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.id, seededRecipe.id);
  assert.equal(response.body.createdAt, seededRecipe.createdAt);
  assert.equal(response.body.name, 'Updated Pancakes');
  assert.equal(response.body.estimatedTime, '30-40 min');
  assert.equal(response.body.cuisine, 'mediterranean');
  assert.equal(response.body.category, 'drinks');
  assert.equal(response.body.temperature, 'cold');
  assert.equal(response.body.ingredients, 'updated ingredient');
  assert.equal(response.body.steps, 'updated step');
  assert.deepEqual(recipeStore.getById(seededRecipe.id), response.body);
});

test('PUT /api/recipes/:id rejects invalid updates', async () => {
  const [seededRecipe] = recipeStore.getAll();
  const response = await request(app).put(`/api/recipes/${seededRecipe.id}`).send({
    name: 'Updated Recipe',
    cuisine: 'european',
    category: 'snack',
    ingredients: 'updated ingredient',
    steps: 'updated step',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'Unsupported recipe category' });
});

test('PUT /api/recipes/:id rejects missing fields', async () => {
  const [seededRecipe] = recipeStore.getAll();
  const response = await request(app).put(`/api/recipes/${seededRecipe.id}`).send({});

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'Name is required' });
});

test('PUT /api/recipes/:id rejects a missing or invalid cuisine', async () => {
  const [seededRecipe] = recipeStore.getAll();

  const missingResponse = await request(app).put(`/api/recipes/${seededRecipe.id}`).send({
    name: 'Updated Recipe',
    category: 'dinner',
    ingredients: 'updated ingredient',
    steps: 'updated step',
  });
  assert.equal(missingResponse.status, 400);
  assert.deepEqual(missingResponse.body, { error: 'Cuisine is required' });

  const invalidResponse = await request(app).put(`/api/recipes/${seededRecipe.id}`).send({
    name: 'Updated Recipe',
    cuisine: 'scandinavian',
    category: 'dinner',
    ingredients: 'updated ingredient',
    steps: 'updated step',
  });
  assert.equal(invalidResponse.status, 400);
  assert.deepEqual(invalidResponse.body, { error: 'Unsupported recipe cuisine' });
});

test('PUT /api/recipes/:id rejects overlong fields', async () => {
  const [seededRecipe] = recipeStore.getAll();
  const cases = [
    ['name', 'x'.repeat(101), 'Name must be 100 characters or fewer'],
    ['estimatedTime', 'x'.repeat(101), 'Estimated total time must be 100 characters or fewer'],
    ['ingredients', 'x'.repeat(2001), 'Ingredients must be 2000 characters or fewer'],
    ['steps', 'x'.repeat(5001), 'Steps must be 5000 characters or fewer'],
  ];

  for (const [field, value, error] of cases) {
    const body = {
      name: 'Updated Recipe',
      cuisine: 'european',
      category: 'dinner',
      ingredients: 'updated ingredient',
      steps: 'updated step',
      [field]: value,
    };
    const response = await request(app).put(`/api/recipes/${seededRecipe.id}`).send(body);

    assert.equal(response.status, 400);
    assert.deepEqual(response.body, { error });
  }
});

test('PUT /api/recipes/:id returns 404 for a missing ID', async () => {
  const response = await request(app).put('/api/recipes/missing-id').send({
    name: 'Updated Recipe',
    cuisine: 'european',
    category: 'dinner',
    ingredients: 'updated ingredient',
    steps: 'updated step',
  });

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: 'Recipe not found' });
});

test('DELETE /api/recipes/:id deletes a found recipe', async () => {
  const [seededRecipe] = recipeStore.getAll();
  const response = await request(app).delete(`/api/recipes/${seededRecipe.id}`);

  assert.equal(response.status, 204);
  assert.equal(response.text, '');
  assert.equal(recipeStore.getById(seededRecipe.id), undefined);
});

test('DELETE /api/recipes/:id returns 404 for a missing ID', async () => {
  const response = await request(app).delete('/api/recipes/missing-id');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: 'Recipe not found' });
});
