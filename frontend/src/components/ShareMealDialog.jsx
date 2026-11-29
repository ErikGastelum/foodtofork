import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client.js'
import { useKitchen } from '../context/KitchenContext.jsx'
import Banner from './Banner.jsx'
import '../styles/account.css'
import '../styles/accountUi.css'

// "Share" on a planned meal (Meal plan page, signed-in users only).
// Uses Jonathan's recipe sharing (POST /me/shares): family opens the link and claims the
// missing ingredients. Managing a share (edit, stop, see claims) stays in Recipes → My recipes.
//
//   <ShareMealDialog meal={plannedMeal} share={existingShare | undefined}
//                    onShared={(share) => ...} onClose={() => ...} />
const DAY_NAMES = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' }

export default function ShareMealDialog({ meal, share, onShared, onClose }) {
  const { isSaved, toggleSaved } = useKitchen()
  const [title, setTitle] = useState(`${DAY_NAMES[meal.day]} ${meal.slot.charAt(0).toUpperCase() + meal.slot.slice(1)}`)
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')

  // Close with the Escape key.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function createShare(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      // Save the recipe too, so the share shows up in My recipes where it's managed.
      if (!isSaved(meal.recipeId)) toggleSaved({ id: meal.recipeId, name: meal.name, thumbnail: meal.thumbnail })
      onShared(await api.createShare(meal.recipeId, title, notes))
    } catch (err) {
      if (err.status === 409) {
        // Already shared (e.g. from My recipes or another tab): show that share instead.
        const existing = (await api.myShares()).find((s) => s.recipe.id === meal.recipeId)
        if (existing) onShared(existing)
        else setError(err.message)
      } else {
        setError(err.message)
      }
    } finally {
      setBusy(false)
    }
  }

  const url = share ? `${window.location.origin}/share/${share.id}` : ''

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied('Link copied.')
    } catch {
      setCopied('Copy the link above by hand.')
    }
  }

  return (
    <div className="plan-dialog__backdrop" onClick={onClose}>
      <div className="card plan-dialog" role="dialog" aria-modal="true" aria-labelledby="share-meal-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="share-meal-title">{share ? 'Shared with family' : 'Share with family'}</h2>
        <p className="account-note">
          {meal.name}. Family can open the link and say who's bringing each missing ingredient, no account needed.
        </p>

        {share ? (
          <>
            <p>
              <strong>{share.title}</strong>
            </p>
            <input className="share-url" readOnly value={url} onFocus={(e) => e.target.select()} aria-label={`Share link for ${share.title}`} />
            <div className="account-row">
              <button type="button" className="btn btn--small btn--primary" onClick={copy}>
                Copy link
              </button>
              <Link className="btn btn--small btn--outline" to="/recipes?tab=mine">
                Manage in My recipes
              </Link>
              <button type="button" className="btn btn--small btn--outline" onClick={onClose}>
                Done
              </button>
            </div>
            {copied && <p className="account-note">{copied}</p>}
          </>
        ) : (
          <form className="share-form" onSubmit={createShare}>
            <label className="field">
              <span>Title</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} required autoFocus />
            </label>
            <label className="field">
              <span>Notes (optional)</span>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="6pm at our place. Bring a chair!" maxLength={1000} rows={3} />
            </label>
            <div className="account-row">
              <button type="submit" className="btn btn--small btn--primary" disabled={busy}>
                {busy ? 'Sharing…' : 'Share'}
              </button>
              <button type="button" className="btn btn--small btn--outline" onClick={onClose}>
                Cancel
              </button>
            </div>
          </form>
        )}

        <Banner kind="error">{error}</Banner>
      </div>
    </div>
  )
}