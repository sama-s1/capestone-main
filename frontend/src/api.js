// ALL calls to the backend live in this file.

// Shared helper: send a request and return the parsed JSON.
async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  })

  // fetch does NOT throw for statuses like 400 or 404, so we check ourselves.
  if (!response.ok) {
    // The error body may be empty or not JSON, e.g. when the backend is down.
    const body = await response.json().catch(() => null)
    throw new Error(body?.error ?? `Request failed with status ${response.status}`)
  }

  // 204 means "success, with nothing to send back" (used for deletes).
  if (response.status === 204) {
    return null
  }

  return response.json()
}

export function getHealth() {
  return request('/api/health')
}

export function getRecipes(category, cuisine, temperature) {
  const params = new URLSearchParams()
  if (category) {
    params.set('category', category)
  }
  if (cuisine) {
    params.set('cuisine', cuisine)
  }
  if (temperature) {
    params.set('temperature', temperature)
  }
  const queryString = params.toString()
  const query = queryString ? `?${queryString}` : ''
  return request(`/api/recipes${query}`)
}

export function getRecipe(id) {
  return request(`/api/recipes/${encodeURIComponent(id)}`)
}

export function createRecipe(recipe) {
  return request('/api/recipes', {
    method: 'POST',
    body: JSON.stringify(recipe),
  })
}

export function updateRecipe(id, recipe) {
  return request(`/api/recipes/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(recipe),
  })
}

export function deleteRecipe(id) {
  return request(`/api/recipes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}
