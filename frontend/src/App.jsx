import RecipeBrowser from './components/RecipeBrowser.jsx'

function App() {
  return (
    <>
      <div className="kitchen-decorations" aria-hidden="true">
        <div className="utensil-rail utensil-rail-left">
          <span>🥄</span>
          <span>🍴</span>
          <span>🥣</span>
          <span>🍳</span>
          <span>🫖</span>
          <span>🥢</span>
        </div>
        <div className="utensil-rail utensil-rail-right">
          <span>🥢</span>
          <span>🫖</span>
          <span>🍳</span>
          <span>🥣</span>
          <span>🍴</span>
          <span>🥄</span>
        </div>
      </div>
      <main>
        <header className="app-header">
          <h1>Recipe Box</h1>
        </header>
        <RecipeBrowser />
      </main>
    </>
  )
}

export default App
