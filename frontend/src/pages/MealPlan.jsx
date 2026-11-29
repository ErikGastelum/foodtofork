import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import { useKitchen } from '../context/KitchenContext.jsx'
import { DAYS, SLOTS, mealAt, mealStatus, today } from '../utils/mealPlan.js'
import '../styles/plan.css'

// Weekly meal plan. Meals are added from a recipe's detail page ("Add to meal plan")
// and saved in localStorage via KitchenContext.
//
// Layout (see styles/plan.css):
//   - desktop: a week grid, one row per day, one column per meal (Breakfast → Snack)
//   - phone:   one card per day; planned meals full width, empty meals as small "+" chips
//
// >>> MAIKA: the weekly shopping list can read `mealPlan` from useKitchen() and use
// mealStatus() from utils/mealPlan.js to get each meal's missing ingredients.
export default function MealPlan() {
  const { mealPlan, inventoryNames, removeMeal } = useKitchen()
  const now = today()
  const dates = weekDates()

  const ready = mealPlan.filter((m) => mealStatus(m, inventoryNames).missing.length === 0).length
  const subtitle = mealPlan.length
    ? `${mealPlan.length} meal${mealPlan.length === 1 ? '' : 's'} planned · ${ready} ready to cook`
    : 'Plan your meals for the week'

  return (
    <>
      <PageHeader title="Meal plan" subtitle={subtitle} />
      <div className="page plan-page">
        {mealPlan.length === 0 && (
          <p className="state-msg">
            <strong>Nothing planned yet.</strong>
            Open any recipe and tap “Add to meal plan”.
          </p>
        )}

        <div className="plan-week">
          {/* Column headers, desktop only */}
          <div className="plan-row plan-row--head" aria-hidden="true">
            <span />
            {SLOTS.map((slot) => (
              <span key={slot} className="plan-head">
                {label(slot)}
              </span>
            ))}
          </div>

          {DAYS.map((day, i) => {
            const isToday = day === now
            return (
              <section key={day} className={'plan-row' + (isToday ? ' plan-row--today' : '')} aria-label={`${day} ${formatDate(dates[i])}`}>
                <h2 className="plan-day">
                  <span>{day}</span>
                  <span className="plan-day__date">{formatDate(dates[i])}</span>
                  {isToday && <span className="chip chip--static chip--active">Today</span>}
                </h2>

                {SLOTS.map((slot) => {
                  const meal = mealAt(mealPlan, day, slot)

                  if (!meal) {
                    return (
                      <Link key={slot} to="/recipes" className="plan-cell plan-cell--empty" aria-label={`Add ${slot} on ${day}`}>
                        <span aria-hidden="true">+</span>
                        <span className="plan-cell__slot">{label(slot)}</span>
                      </Link>
                    )
                  }

                  const { match, missing } = mealStatus(meal, inventoryNames)
                  return (
                    <div key={slot} className="plan-cell plan-meal card">
                      <Link to={`/recipes/${meal.recipeId}`} className="plan-meal__link">
                        <span className="plan-meal__img">{meal.thumbnail ? <img src={meal.thumbnail} alt="" /> : '🍽️'}</span>
                        <span className="plan-meal__text">
                          <span className="plan-meal__slot">{label(slot)}</span>
                          <span className="plan-meal__name">{meal.name}</span>
                          <span className={'chip chip--static' + (missing.length ? ' chip--warn' : '')}>
                            {missing.length ? `${match}% · ${missing.length} missing` : 'Ready to cook'}
                          </span>
                        </span>
                      </Link>
                      <button
                        type="button"
                        className="item__remove"
                        aria-label={`Remove ${meal.name} from ${day} ${slot}`}
                        onClick={() => removeMeal(day, slot)}
                      >
                        ✕
                      </button>
                    </div>
                  )
                })}
              </section>
            )
          })}
        </div>
      </div>
    </>
  )
}

// 'breakfast' -> 'Breakfast'
function label(slot) {
  return slot.charAt(0).toUpperCase() + slot.slice(1)
}

// The dates of this week's Monday..Sunday.
function weekDates() {
  const monday = new Date()
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  return DAYS.map((_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i))
}

// Date -> 'Nov 9'
function formatDate(date) {
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}