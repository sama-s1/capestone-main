import { useEffect, useState } from 'react'
import { getRecipes } from '../api.js'
import RecipeDetail from './RecipeDetail.jsx'
import RecipeForm from './RecipeForm.jsx'
import DropdownSelect from './DropdownSelect.jsx'
import DrinkTemperature from './DrinkTemperature.jsx'

const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'dessert', label: 'Dessert' },
  { value: 'drinks', label: 'Drinks' },
]

const CUISINES = [
  { value: '', label: 'All cuisines' },
  { value: 'middle-eastern', label: 'Middle Eastern' },
  { value: 'mediterranean', label: 'Mediterranean' },
  { value: 'east-asian', label: 'East Asian' },
  { value: 'south-southeast-asian', label: 'South/Southeast Asian' },
  { value: 'european', label: 'European' },
  { value: 'latin-american', label: 'Latin American' },
  { value: 'african', label: 'African' },
]

const TEMPERATURES = [
  { value: '', label: 'All temperatures' },
  { value: 'hot', label: 'Hot' },
  { value: 'cold', label: 'Cold' },
]

const ESTIMATED_TIMES = {
  Shakshuka: '35-45 min',
  'Ful Medames': '15-25 min',
  'Hummus with Warm Pita': '15-25 min',
  'Falafel Wrap': '40-55 min',
  'Fattoush Salad': '20-30 min',
  'Chicken Shawarma': '1 hr 10 min-1 hr 30 min',
  'Lamb Kofta with Rice': '40-50 min',
  Mujaddara: '55-70 min',
  Baklava: '1 hr-1 hr 20 min',
  Kunafa: '50-65 min',
  'Greek Yogurt with Honey and Walnuts': '10-15 min',
  'Pan con Tomate': '10-15 min',
  'Greek Salad': '15-20 min',
  Spanakopita: '1 hr-1 hr 15 min',
  'Caprese Panini': '15-20 min',
  Moussaka: '1 hr 30 min-2 hr',
  Paella: '50-65 min',
  Ratatouille: '1 hr-1 hr 15 min',
  'Grilled Sea Bream with Lemon and Herbs': '35-45 min',
  Loukoumades: '1 hr 20 min-1 hr 40 min',
  'Chicken Congee': '1 hr 15 min-1 hr 30 min',
  Tamagoyaki: '20-30 min',
  'Chicken Fried Rice': '25-35 min',
  Bibimbap: '50-65 min',
  'Miso Ramen': '35-45 min',
  'Kung Pao Chicken': '35-45 min',
  'Mapo Tofu': '30-40 min',
  'Beef Bulgogi': '55-65 min',
  Mochi: '30-40 min',
  Dorayaki: '35-45 min',
  'Masala Dosa': '35-45 min',
  Poha: '20-30 min',
  'Chana Masala': '45-55 min',
  'Pad Thai': '35-45 min',
  'Vietnamese Pho': '1 hr 10 min-1 hr 25 min',
  'Butter Chicken': '1 hr-1 hr 20 min',
  'Chicken Rendang': '1 hr 30 min-2 hr',
  Laksa: '35-45 min',
  'Mango Sticky Rice': '4 hr 30 min-5 hr',
  'Gulab Jamun': '1 hr 30 min-2 hr',
  'Full English Breakfast': '45-55 min',
  'Crepes with Lemon and Sugar': '40-50 min',
  'Croque Monsieur': '35-45 min',
  'Quiche Lorraine': '1 hr 20 min-1 hr 40 min',
  'Schnitzel with Potato Salad': '50-60 min',
  'Beef Bourguignon': '3 hr 15 min-3 hr 45 min',
  'Swedish Meatballs': '50-60 min',
  "Shepherd's Pie": '1 hr 20 min-1 hr 40 min',
  Tiramisu: '6 hr 30 min-7 hr',
  'Apple Strudel': '1 hr 30 min-1 hr 45 min',
  'Huevos Rancheros': '30-40 min',
  'Arepas with Cheese': '30-40 min',
  'Chicken Quesadillas': '30-40 min',
  Ceviche: '35-45 min',
  Empanadas: '1 hr 20 min-1 hr 40 min',
  'Beef Tacos': '30-40 min',
  Feijoada: '1 hr 30 min-1 hr 50 min',
  'Pollo a la Brasa': '1 hr 45 min-2 hr 15 min',
  'Tres Leches Cake': '5 hr 30 min-6 hr',
  Churros: '40-50 min',
  Msemen: '1 hr-1 hr 20 min',
  Mandazi: '1 hr 30 min-1 hr 45 min',
  Koshari: '1 hr-1 hr 15 min',
  'Bunny Chow': '50-65 min',
  'Jollof Rice': '1 hr-1 hr 10 min',
  'Chicken Tagine': '1 hr-1 hr 15 min',
  'Doro Wat': '1 hr 20 min-1 hr 35 min',
  Bobotie: '1 hr 10 min-1 hr 25 min',
  'Malva Pudding': '55-65 min',
  Basbousa: '1 hr-1 hr 15 min',
  'Vanilla Milkshake': '10-15 min',
  'Chocolate Milkshake': '10-15 min',
  'Strawberry Milkshake': '10-15 min',
  'Iced Matcha Latte': '10-15 min',
  'Hot Matcha Latte': '10-15 min',
  'Ginger Lemon Tea': '15-20 min',
  'Vietnamese Iced Coffee': '10-15 min',
  'Masala Chai': '20-25 min',
  'Thai Iced Tea': '20-25 min',
  'Mango Lassi': '10-15 min',
  'Turkish Coffee': '10-15 min',
  'Pomegranate Mint Lemonade': '15-20 min',
  'Greek Frappe': '10-15 min',
  'Honey Cinnamon Latte': '10-15 min',
  'Hibiscus Iced Tea': '2 hr 15 min-2 hr 30 min',
  'Moroccan Mint Tea': '15-20 min',
  Horchata: '4 hr 20 min-4 hr 35 min',
  'Agua Fresca de Jamaica': '2 hr 15 min-2 hr 30 min',
  'Tropical Smoothie': '10-15 min',
  'Green Smoothie': '10-15 min',
}

function RecipeBrowser() {
  const [category, setCategory] = useState('')
  const [cuisine, setCuisine] = useState('')
  const [temperature, setTemperature] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [recipes, setRecipes] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [selectedRecipeId, setSelectedRecipeId] = useState(null)
  const [view, setView] = useState('list')
  const [refreshKey, setRefreshKey] = useState(0)
  const selectedRecipe = recipes.find((recipe) => recipe.id === selectedRecipeId)
  const normalizedSearch = searchTerm.trim().toLowerCase()
  const visibleRecipes = recipes.filter((recipe) =>
    recipe.name.toLowerCase().includes(normalizedSearch))

  useEffect(() => {
    let ignore = false

    async function loadRecipes() {
      setStatus('loading')
      setError('')

      try {
        const selectedTemperature = category === 'drinks' ? temperature : ''
        const data = await getRecipes(category, cuisine, selectedTemperature)
        if (!ignore) {
          setRecipes(data)
          setStatus('success')
        }
      } catch (caughtError) {
        if (!ignore) {
          setError(caughtError.message)
          setStatus('error')
        }
      }
    }

    loadRecipes()

    return () => {
      ignore = true
    }
  }, [category, cuisine, temperature, refreshKey])

  return (
    <section>
      {view === 'detail' ? (
        <RecipeDetail
          recipeId={selectedRecipeId}
          initialEstimatedTime={
            selectedRecipe?.estimatedTime
              ?? (selectedRecipe ? ESTIMATED_TIMES[selectedRecipe.name] : undefined)
              ?? 'not set'
          }
          onBack={() => setView('list')}
          onChanged={() => setRefreshKey((current) => current + 1)}
        />
      ) : view === 'create' ? (
        <RecipeForm
          onCreated={() => {
            setCategory('')
            setCuisine('')
            setTemperature('')
            setSearchTerm('')
            setRefreshKey((current) => current + 1)
            setView('list')
          }}
          onCancel={() => setView('list')}
        />
      ) : (
        <>
          <button
            type="button"
            className="add-button"
            onClick={() => setView('create')}
          >
            Add recipe
          </button>

          <div className={`recipe-filters${category === 'drinks' ? ' with-temperature-filter' : ''}`}>
            <label className="search-filter">
              <span>Search by dish name</span>
              <input
                type="search"
                value={searchTerm}
                placeholder="e.g. Shakshuka"
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </label>

            <div className="category-filter" aria-label="Filter recipes by category">
              {CATEGORIES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={category === option.value ? 'active' : ''}
                  aria-pressed={category === option.value}
                  onClick={() => {
                    setCategory(option.value)
                    if (option.value !== 'drinks') {
                      setTemperature('')
                    }
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="cuisine-filter">
              <label htmlFor="recipe-cuisine-filter">Cuisine</label>
              <DropdownSelect
                id="recipe-cuisine-filter"
                options={CUISINES}
                value={cuisine}
                onChange={setCuisine}
              />
            </div>
            {category === 'drinks' && (
              <div className="temperature-filter">
                <label htmlFor="recipe-temperature-filter">Serving temperature</label>
                <DropdownSelect
                  id="recipe-temperature-filter"
                  options={TEMPERATURES}
                  value={temperature}
                  onChange={setTemperature}
                />
              </div>
            )}
          </div>

          {status === 'loading' && <p role="status">Loading recipes…</p>}
          {status === 'error' && <p role="alert" className="error">{error}</p>}
          {status === 'success' && visibleRecipes.length === 0 && (
            <p>No recipes match your filters or search.</p>
          )}
          {status === 'success' && visibleRecipes.length > 0 && (
            <ul className="recipe-list">
              {visibleRecipes.map((recipe) => (
                <li key={recipe.id} className="recipe-card">
                  <h2>{recipe.name}</h2>
                  <p className="category">{recipe.category}</p>
                  <p className="cuisine">{recipe.cuisine}</p>
                  {recipe.category === 'drinks' && (
                    <DrinkTemperature temperature={recipe.temperature} />
                  )}
                  <p className="recipe-time">
                    Estimated total time: {recipe.estimatedTime ?? ESTIMATED_TIMES[recipe.name] ?? 'not set'}
                  </p>
                  <button
                    type="button"
                    className="view-button"
                    onClick={() => {
                      setSelectedRecipeId(recipe.id)
                      setView('detail')
                    }}
                  >
                    View recipe
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}

export default RecipeBrowser