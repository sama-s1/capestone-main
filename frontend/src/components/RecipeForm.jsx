import { useState } from 'react'
import { createRecipe, updateRecipe } from '../api.js'
import DropdownSelect from './DropdownSelect.jsx'

const CUISINES = [
  { value: '', label: 'Choose a cuisine' },
  { value: 'middle-eastern', label: 'Middle Eastern' },
  { value: 'mediterranean', label: 'Mediterranean' },
  { value: 'east-asian', label: 'East Asian' },
  { value: 'south-southeast-asian', label: 'South/Southeast Asian' },
  { value: 'european', label: 'European' },
  { value: 'latin-american', label: 'Latin American' },
  { value: 'african', label: 'African' },
]

const CATEGORIES = [
  { value: '', label: 'Choose a category' },
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'dessert', label: 'Dessert' },
  { value: 'drinks', label: 'Drinks' },
]

const TEMPERATURES = [
  { value: '', label: 'Choose a serving temperature' },
  { value: 'hot', label: 'Hot' },
  { value: 'cold', label: 'Cold' },
  { value: 'both', label: 'Hot and cold' },
]

function RecipeForm({ initialRecipe = null, onCreated, onUpdated, onCancel }) {
  const [name, setName] = useState(initialRecipe?.name ?? '')
  const initialEstimatedTime = initialRecipe?.estimatedTime
  const [estimatedTime, setEstimatedTime] = useState(
    initialEstimatedTime && initialEstimatedTime !== 'not set' ? initialEstimatedTime : '',
  )
  const [cuisine, setCuisine] = useState(initialRecipe?.cuisine ?? '')
  const [category, setCategory] = useState(initialRecipe?.category ?? '')
  const [temperature, setTemperature] = useState(initialRecipe?.temperature ?? '')
  const [ingredients, setIngredients] = useState(initialRecipe?.ingredients ?? '')
  const [steps, setSteps] = useState(initialRecipe?.steps ?? '')
  const [hotSteps, setHotSteps] = useState(initialRecipe?.hotSteps ?? initialRecipe?.steps ?? '')
  const [coldSteps, setColdSteps] = useState(initialRecipe?.coldSteps ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function handleCategoryChange(value) {
    setCategory(value)
    if (value !== 'drinks') {
      setTemperature('')
    }
  }

  function handleTemperatureChange(value) {
    setTemperature(value)
    if (value === 'both' && !hotSteps.trim()) {
      setHotSteps(steps)
    } else if (value === 'hot') {
      setSteps(hotSteps || steps)
    } else if (value === 'cold') {
      setSteps(coldSteps || steps)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!cuisine || !category) {
      setError('Please choose a cuisine and category.')
      return
    }
    if (category === 'drinks' && !temperature) {
      setError('Please choose a serving temperature for drinks.')
      return
    }

    setSaving(true)

    try {
      const hasBothDrinkTemperatures = category === 'drinks' && temperature === 'both'
      const recipeData = {
        name,
        estimatedTime,
        cuisine,
        category,
        ingredients,
        steps: hasBothDrinkTemperatures ? hotSteps : steps,
        ...(category === 'drinks'
          ? {
              temperature,
              ...(hasBothDrinkTemperatures ? { hotSteps, coldSteps } : {}),
            }
          : {}),
      }
      const recipe = initialRecipe
        ? await updateRecipe(initialRecipe.id, recipeData)
        : await createRecipe(recipeData)

      if (initialRecipe) {
        onUpdated(recipe)
      } else {
        onCreated(recipe)
      }
    } catch (caughtError) {
      setError(caughtError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="recipe-form-section">
      <button type="button" className="back-button" onClick={onCancel}>
        {initialRecipe ? 'Cancel editing' : 'Back to recipes'}
      </button>

      <h2>{initialRecipe ? 'Edit recipe' : 'Add a recipe'}</h2>
      <form className="recipe-form" onSubmit={handleSubmit}>
        <label htmlFor="recipe-name">Name</label>
        <input
          id="recipe-name"
          name="name"
          type="text"
          value={name}
          maxLength={100}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <label htmlFor="recipe-estimated-time">Estimated total time (optional)</label>
        <input
          id="recipe-estimated-time"
          name="estimatedTime"
          type="text"
          value={estimatedTime}
          maxLength={100}
          placeholder="e.g. 30-45 min"
          onChange={(event) => setEstimatedTime(event.target.value)}
        />

        <label htmlFor="recipe-cuisine">Cuisine</label>
        <DropdownSelect
          id="recipe-cuisine"
          options={CUISINES}
          value={cuisine}
          onChange={setCuisine}
          required
        />

        <label htmlFor="recipe-category">Category</label>
        <DropdownSelect
          id="recipe-category"
          options={CATEGORIES}
          value={category}
          onChange={handleCategoryChange}
          required
        />

        {category === 'drinks' && (
          <>
            <label htmlFor="recipe-temperature">Serving temperature</label>
            <DropdownSelect
              id="recipe-temperature"
              options={TEMPERATURES}
              value={temperature}
              onChange={handleTemperatureChange}
              required
            />
          </>
        )}

        <label htmlFor="recipe-ingredients">Ingredients</label>
        <textarea
          id="recipe-ingredients"
          name="ingredients"
          value={ingredients}
          maxLength={2000}
          rows={6}
          onChange={(event) => setIngredients(event.target.value)}
          required
        />

        {category === 'drinks' && temperature === 'both' ? (
          <>
            <label htmlFor="recipe-hot-steps">Hot Steps</label>
            <textarea
              id="recipe-hot-steps"
              name="hotSteps"
              value={hotSteps}
              maxLength={5000}
              rows={8}
              onChange={(event) => setHotSteps(event.target.value)}
              required
            />
            <label htmlFor="recipe-cold-steps">Cold Steps</label>
            <textarea
              id="recipe-cold-steps"
              name="coldSteps"
              value={coldSteps}
              maxLength={5000}
              rows={8}
              onChange={(event) => setColdSteps(event.target.value)}
              required
            />
          </>
        ) : (
          <>
            <label htmlFor="recipe-steps">
              {category === 'drinks' && temperature
                ? `${temperature === 'hot' ? 'Hot' : 'Cold'} Steps`
                : 'Steps'}
            </label>
            <textarea
              id="recipe-steps"
              name="steps"
              value={steps}
              maxLength={5000}
              rows={8}
              onChange={(event) => setSteps(event.target.value)}
              required={category !== 'drinks' || Boolean(temperature)}
            />
          </>
        )}

        {error && <p role="alert" className="error">{error}</p>}

        <button type="submit" className="submit-button" disabled={saving}>
          {saving ? 'Saving…' : 'Save recipe'}
        </button>
      </form>
    </section>
  )
}

export default RecipeForm
