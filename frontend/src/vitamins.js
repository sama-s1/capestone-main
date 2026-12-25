const VITAMIN_RULES = [
  {
    name: 'Vitamin A',
    pattern: /\b(?:carrot\w*|sweet potato\w*|pumpkin\w*|spinach|kale|chard|lettuce|mango\w*|tomato\w*|eggs?|red bell pepper\w*|butter|mozzarella|feta|ricotta|cheese)\b/,
  },
  {
    name: 'Vitamin C',
    pattern: /\b(?:lemon\w*|lime\w*|orange\w*|tomato\w*|bell pepper\w*|berr(?:y|ies)|strawberr(?:y|ies)|mango\w*|pineapple\w*|kiwi\w*|broccoli|cabbage\w*|potato\w*|spinach|parsley|coriander|cilantro|hibiscus)\b/,
  },
  {
    name: 'Vitamin D',
    pattern: /\b(?:eggs?|salmon|mackerel|sardine\w*|trout|sea bream|tuna)\b/,
  },
  {
    name: 'Vitamin E',
    pattern: /\b(?:olive oil|almond\w*|walnut\w*|pistachio\w*|peanut\w*|sesame seed\w*|sunflower seed\w*|avocado\w*|spinach)\b/,
  },
  {
    name: 'Vitamin K',
    pattern: /\b(?:spinach|kale|chard|lettuce|cabbage\w*|broccoli|parsley|coriander|cilantro|basil|mint|matcha)\b/,
  },
  {
    name: 'Vitamin B1 (thiamin)',
    pattern: /\b(?:chickpea\w*|lentil\w*|bean\w*|fava\w*|pea\w*|peanut\w*|sesame seed\w*|sunflower seed\w*|brown rice|whole.?grain)\b/,
  },
  {
    name: 'Vitamin B2 (riboflavin)',
    pattern: /\b(?:eggs?|yogurt\w*|yoghurt\w*|milk|cheese|cream|mozzarella|feta|ricotta|mushroom\w*|almond\w*|spinach|coffee)\b/,
    dairySource: true,
  },
  {
    name: 'Vitamin B3 (niacin)',
    pattern: /\b(?:chicken|turkey|beef|lamb|pork|fish|tuna|salmon|peanut\w*|mushroom\w*|coffee)\b/,
  },
  {
    name: 'Vitamin B6',
    pattern: /\b(?:chicken|turkey|fish|salmon|tuna|potato\w*|banana\w*|chickpea\w*|lentil\w*|beef)\b/,
  },
  {
    name: 'Vitamin B9 (folate)',
    pattern: /\b(?:chickpea\w*|lentil\w*|bean\w*|fava\w*|pea\w*|spinach|kale|chard|lettuce|parsley|coriander|cilantro|asparagus|avocado\w*|orange\w*)\b/,
  },
  {
    name: 'Vitamin B12',
    pattern: /\b(?:chicken|turkey|beef|lamb|pork|fish|tuna|salmon|prawn\w*|shrimp|eggs?|yogurt\w*|yoghurt\w*|milk|cheese|mozzarella|feta|ricotta|cream)\b/,
    dairySource: true,
  },
]

export function getVitaminHighlights(ingredients) {
  const ingredientText = ingredients.toLowerCase()
  const dairyText = ingredientText.replace(/\b(?:coconut|soy|oat|almond|rice) milk\b/g, '')

  return VITAMIN_RULES
    .filter(({ pattern, dairySource }) => pattern.test(dairySource ? dairyText : ingredientText))
    .map(({ name }) => name)
}
