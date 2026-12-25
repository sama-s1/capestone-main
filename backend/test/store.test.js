import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, recipeStore } from '../src/store.js';

// Made-up data, used only by these tests.
const seed = [
  { id: '1', name: 'First', done: false },
  { id: '2', name: 'Second', done: false },
];

const store = createStore(seed);

// Every test starts from the same data.
beforeEach(() => {
  store.reset();
});

test('create assigns an id and saves the item', () => {
  const created = store.create({ name: 'Third', done: false });

  assert.equal(typeof created.id, 'string');
  assert.notEqual(created.id, '');
  assert.deepEqual(store.getById(created.id), created);
});

test('getById returns undefined for an unknown id', () => {
  assert.equal(store.getById('nope'), undefined);
});

test('update changes only the given fields', () => {
  store.update('1', { done: true });

  assert.deepEqual(store.getById('1'), { id: '1', name: 'First', done: true });
  assert.deepEqual(store.getById('2'), seed[1]);
});

test('remove deletes the item', () => {
  assert.equal(store.remove('1'), true);

  assert.equal(store.getById('1'), undefined);
  assert.deepEqual(store.getAll(), [seed[1]]);
});

test('reset restores the seed data', () => {
  store.create({ name: 'Third', done: false });
  store.update('1', { name: 'Changed' });
  store.remove('2');

  store.reset();

  assert.deepEqual(store.getAll(), seed);
});

beforeEach(() => {
  recipeStore.reset();
});

test('recipe store loads all 90 seeded recipes with valid fields', () => {
  const recipes = recipeStore.getAll();

  assert.equal(recipes.length, 90);
  assert.equal(new Set(recipes.map((recipe) => recipe.name)).size, 90);

  for (const recipe of recipes) {
    assert.equal(typeof recipe.id, 'string');
    assert.notEqual(recipe.id, '');
    assert.ok([
      'middle-eastern',
      'mediterranean',
      'east-asian',
      'south-southeast-asian',
      'european',
      'latin-american',
      'african',
    ].includes(recipe.cuisine));
    assert.ok(['breakfast', 'lunch', 'dinner', 'dessert', 'drinks'].includes(recipe.category));
    assert.equal(typeof recipe.ingredients, 'string');
    assert.ok(recipe.ingredients.startsWith('Serves '));
    assert.equal(typeof recipe.steps, 'string');
    assert.ok(recipe.steps.split('\n').length >= 4);
    assert.ok(recipe.steps.split('\n').length <= 8);
    if (recipe.category === 'drinks') {
      assert.ok(['hot', 'cold', 'both'].includes(recipe.temperature));
      if (recipe.temperature === 'both') {
        assert.equal(typeof recipe.hotSteps, 'string');
        assert.ok(recipe.hotSteps.trim());
        assert.ok(recipe.hotSteps.split('\n').length >= 4);
        assert.ok(recipe.hotSteps.split('\n').length <= 8);
        assert.equal(typeof recipe.coldSteps, 'string');
        assert.ok(recipe.coldSteps.trim());
        assert.ok(recipe.coldSteps.split('\n').length >= 4);
        assert.ok(recipe.coldSteps.split('\n').length <= 8);
      }
    }
    assert.equal(typeof recipe.createdAt, 'string');
  }

  for (const cuisine of [
    'middle-eastern',
    'mediterranean',
    'east-asian',
    'south-southeast-asian',
    'european',
    'latin-american',
    'african',
  ]) {
    assert.ok(recipes.filter((recipe) => recipe.cuisine === cuisine).length >= 10);
  }
});

test('recipe store supports create, update, and remove', () => {
  const created = recipeStore.create({
    name: 'Test Recipe',
    cuisine: 'east-asian',
    category: 'lunch',
    ingredients: 'ingredient',
    steps: 'step',
    createdAt: '2026-12-09T12:00:00.000Z',
  });

  assert.equal(recipeStore.getById(created.id)?.name, 'Test Recipe');

  const updated = recipeStore.update(created.id, { name: 'Updated Recipe' });
  assert.equal(updated.name, 'Updated Recipe');
  assert.equal(recipeStore.remove(created.id), true);
  assert.equal(recipeStore.getById(created.id), undefined);
});

test('recipe store reset restores the seed data', () => {
  const original = recipeStore.getAll();
  const created = recipeStore.create({ name: 'Temporary', category: 'dessert', ingredients: 'x', steps: 'y', createdAt: '2026-12-09T12:00:00.000Z' });

  recipeStore.remove(created.id);
  recipeStore.update(original[0].id, { name: 'Changed' });
  recipeStore.reset();

  assert.deepEqual(recipeStore.getAll(), original);
});
