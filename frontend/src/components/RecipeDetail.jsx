import { useEffect, useState } from 'react'
import { deleteRecipe, getRecipe } from '../api.js'
import { getVitaminHighlights } from '../vitamins.js'
import DrinkTemperature from './DrinkTemperature.jsx'
import RecipeForm from './RecipeForm.jsx'

const INGREDIENT_EMOJIS = [
  [/chicken/, '🍗'],
  [/\b(beef|lamb)\b/, '🥩'],
  [/pork|bacon|ham|sausage/, '🥓'],
  [/ginger|galangal/, '🫚'],
  [/coffee|espresso/, '☕'],
  [/matcha|green tea|black tea|tea leaves/, '🍵'],
  [/hibiscus/, '🌺'],
  [/strawberr|berries/, '🍓'],
  [/mango/, '🥭'],
  [/pineapple/, '🍍'],
  [/banana/, '🍌'],
  [/mint/, '🌿'],
  [/fish|sea bream/, '🐟'],
  [/prawn|shrimp/, '🦐'],
  [/egg/, '🥚'],
  [/rice/, '🍚'],
  [/noodle|pasta|macaroni/, '🍜'],
  [/bread|pita|flatbread|tortilla|loaf|ciabatta|crepe|filo|pastry/, '🍞'],
  [/chickpea|lentil|bean/, '🫘'],
  [/onion|shallot|spring onion/, '🧅'],
  [/garlic/, '🧄'],
  [/tomato/, '🍅'],
  [/chili|chilli|paprika|pepper flakes/, '🌶️'],
  [/bell pepper|capsicum/, '🫑'],
  [/lemon|lime|citrus/, '🍋'],
  [/parsley|coriander|cilantro|basil|mint|thyme|oregano|herb/, '🌿'],
  [/coconut/, '🥥'],
  [/yogurt|yoghurt|milk|cream/, '🥛'],
  [/cheese|feta|mozzarella|parmesan/, '🧀'],
  [/butter/, '🧈'],
  [/flour|semolina|cornmeal|breadcrumbs/, '🌾'],
  [/olive oil|vegetable oil|neutral oil/, '🫒'],
  [/potato/, '🥔'],
  [/aubergine|eggplant/, '🍆'],
  [/courgette|zucchini|cucumber/, '🥒'],
  [/mushroom/, '🍄'],
  [/carrot/, '🥕'],
  [/spinach|lettuce|cabbage|greens/, '🥬'],
  [/tofu/, '🧊'],
  [/walnut|pistachio|almond|peanut|nut\b/, '🥜'],
  [/honey/, '🍯'],
  [/sugar/, '🍬'],
  [/apple/, '🍎'],
  [/salt|spice|cumin|cinnamon|turmeric|curry|masala|saffron|black pepper/, '🧂'],
  [/water|stock|broth/, '💧'],
]

function getIngredientEmoji(ingredient) {
  const match = INGREDIENT_EMOJIS.find(([pattern]) => pattern.test(ingredient.toLowerCase()))
  return match?.[1] ?? ''
}

function RecipeDetail({ recipeId, initialEstimatedTime, onBack, onChanged }) {
  const [recipe, setRecipe] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let ignore = false

    async function loadRecipe() {
      setStatus('loading')
      setError('')

      try {
        const data = await getRecipe(recipeId)
        if (!ignore) {
          setRecipe(data)
          setStatus('success')
        }
      } catch (caughtError) {
        if (!ignore) {
          setError(caughtError.message)
          setStatus('error')
        }
      }
    }

    loadRecipe()

    return () => {
      ignore = true
    }
  }, [recipeId])

  async function handleDelete() {
    setDeleting(true)
    setError('')

    try {
      await deleteRecipe(recipeId)
      onChanged()
      onBack()
    } catch (caughtError) {
      setError(caughtError.message)
    } finally {
      setDeleting(false)
    }
  }

  const vitamins = recipe ? getVitaminHighlights(recipe.ingredients) : []
  const stepSections = recipe
    ? recipe.category === 'drinks' && recipe.temperature === 'both'
      ? [
          { title: 'Hot Steps', content: recipe.hotSteps },
          { title: 'Cold Steps', content: recipe.coldSteps },
        ]
      : [{
          title: recipe.category === 'drinks'
            ? `${recipe.temperature === 'hot' ? 'Hot' : 'Cold'} Steps`
            : 'Steps',
          content: recipe.steps,
        }]
    : []

  if (editing && recipe) {
    return (
      <RecipeForm
        initialRecipe={{
          ...recipe,
          estimatedTime: recipe.estimatedTime ?? initialEstimatedTime ?? 'not set',
        }}
        onUpdated={(updatedRecipe) => {
          setRecipe(updatedRecipe)
          setEditing(false)
          onChanged()
        }}
        onCancel={() => setEditing(false)}
      />
    )
  }

  return (
    <section>
      <button type="button" className="back-button" onClick={onBack}>
        Back to recipes
      </button>

      {status === 'loading' && <p role="status">Loading recipe…</p>}
      {status === 'error' && <p role="alert" className="error">{error}</p>}
      {status === 'success' && !recipe && <p>Recipe not found.</p>}
      {status === 'success' && recipe && (
        <article className="recipe-detail">
          <p className="category">{recipe.category}</p>
          <p className="cuisine">{recipe.cuisine}</p>
          {recipe.category === 'drinks' && (
            <DrinkTemperature temperature={recipe.temperature} />
          )}
          <h2>{recipe.name}</h2>
          <section className="recipe-section vitamin-section">
            <h3>Vitamin highlights</h3>
            {vitamins.length > 0 ? (
              <ul className="vitamin-list">
                {vitamins.map((vitamin) => <li key={vitamin}>{vitamin}</li>)}
              </ul>
            ) : (
              <p>No notable vitamin sources identified in the listed ingredients.</p>
            )}
            <p className="vitamin-note">
              Note: Highlights are estimated from the ingredients; amounts are not calculated.
            </p>
          </section>
          {error && <p role="alert" className="error">{error}</p>}
          <div className="recipe-actions">
            <button
              type="button"
              className="edit-button"
              onClick={() => setEditing(true)}
            >
              Edit recipe
            </button>
            <button
              type="button"
              className="delete-button"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Deleting…' : 'Delete recipe'}
            </button>
          </div>

          <section className="recipe-section">
            <h3>Ingredients</h3>
            <ul>
              {recipe.ingredients
                .split('\n')
                .map((ingredient) => ingredient.trim())
                .filter(Boolean)
                .map((ingredient) => (
                  <li key={ingredient}>
                    {getIngredientEmoji(ingredient) && (
                      <span className="ingredient-emoji" aria-hidden="true">
                        {getIngredientEmoji(ingredient)}
                      </span>
                    )}
                    {ingredient}
                  </li>
                ))}
            </ul>
          </section>

          {stepSections.map(({ title, content }) => (
            <section className="recipe-section" key={title}>
              <h3>{title}</h3>
              <ol>
                {content
                  .split('\n')
                  .map((step) => step.trim())
                  .filter(Boolean)
                  .map((step) => (
                    <li key={step}>{step}</li>
                  ))}
              </ol>
            </section>
          ))}
        </article>
      )}
    </section>
  )
}

export default RecipeDetail
