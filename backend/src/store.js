import crypto from 'node:crypto';
import seedRecipes from './seed.js';

// An in-memory store. Data is lost when the server restarts.
//
// How to use it for your own resource (add this at the bottom of this file):
//
//   export const bookStore = createStore([
//     { id: crypto.randomUUID(), title: 'Dune', author: 'Frank Herbert' },
//   ]);
//
// Then in src/routes/books.js:
//
//   import { bookStore } from '../store.js';
//   const books = bookStore.getAll();
//
export function createStore(seedItems = []) {
  // structuredClone makes a deep copy, so changes never touch the seed data.
  let items = structuredClone(seedItems);

  return {
    // Every method returns copies: the only way to change data is through the store.
    getAll() {
      return structuredClone(items);
    },

    // Returns the item, or undefined if there is no item with that id.
    getById(id) {
      return structuredClone(items.find((item) => item.id === id));
    },

    create(data) {
      // `id` comes last so that it overrides any id sent in `data`.
      const item = { ...structuredClone(data), id: crypto.randomUUID() };
      items.push(item);
      return structuredClone(item);
    },

    // Changes only the fields in `changes`. Returns undefined if not found.
    update(id, changes) {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) {
        return undefined;
      }
      items[index] = { ...items[index], ...structuredClone(changes), id };
      return structuredClone(items[index]);
    },

    // Returns true if an item was removed, false if not found.
    remove(id) {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) {
        return false;
      }
      items.splice(index, 1);
      return true;
    },

    reset() {
      items = structuredClone(seedItems);
    },
  };
}

const seedCreatedAt = '2026-01-01T00:00:00.000Z';

export const recipeStore = createStore(
  seedRecipes.map((recipe) => ({
    ...recipe,
    id: crypto.randomUUID(),
    createdAt: seedCreatedAt,
  })),
);
