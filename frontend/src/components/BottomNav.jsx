import { NavLink } from 'react-router-dom'

// Phone navigation: Pantry, Recipes, Missing, Account.
// Scan and Add manually live at the top of the Pantry page.
const tab = ({ isActive }) => 'bottom-nav__link' + (isActive ? ' is-active' : '')

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main">
      <NavLink to="/" end className={tab}>
        <span aria-hidden="true">🥫</span>
        Pantry
      </NavLink>
      <NavLink to="/recipes" className={tab}>
        <span aria-hidden="true">📖</span>
        Recipes
      </NavLink>
      <NavLink to="/plan" className={tab}>
        <span aria-hidden="true">📅</span>
        Plan
      </NavLink>
      <NavLink to="/missing" className={tab}>
        <span aria-hidden="true">🛒</span>
        Missing
      </NavLink>
      <NavLink to="/account" className={tab}>
        <span aria-hidden="true">👤</span>
        Account
      </NavLink>
    </nav>
  )
}
