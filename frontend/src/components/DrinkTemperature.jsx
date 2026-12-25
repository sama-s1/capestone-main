function DrinkTemperature({ temperature }) {
  if (!['hot', 'cold', 'both'].includes(temperature)) {
    return null
  }

  const label = temperature === 'both'
    ? 'Hot and Cold'
    : temperature === 'hot'
      ? 'Hot'
      : 'Cold'

  return (
    <p className="drink-temperature">{label}</p>
  )
}

export default DrinkTemperature
