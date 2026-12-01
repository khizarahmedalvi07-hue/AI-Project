---

### `CHANGELOG.md`

```markdown
# Changelog

All notable changes to **NutriSync** are documented in this file.

---

## [0.2.0] - 2026-12-01 (`Frontend-Update`)

### Added
- **Light & Dark Theme System:** Added CSS custom properties (`:root` and `body.dark`) in `templates/base.html` with a theme toggle button persisted across pages via `localStorage` (`nutrisync-theme`).
- **Tabbed Weekly Workout Selector:** Updated `static/js/dashboard.js` to render a **Mon–Sun** day tab bar inside `#workout-checklist-mount`, automatically selecting the current day of the week.
- **Split-Screen Auth Pages:** Redesigned `templates/login.html` and `templates/signup.html` with a responsive 50/50 split layout, password visibility toggle, and hero image support (`static/images/bg.jpg`).
- **Enhanced Dashboard Layout:** Added a 4-column KPI calorie summary strip (`Daily Target`, `Eaten`, `Burned`, `Remaining`) and an asymmetric 2-column bento grid for food scanning, meal recommendations, workouts, and weight tracking.

### Changed
- **Global Design System:** Migrated all templates (`base.html`, `dashboard.html`, `onboarding.html`, `login.html`, `signup.html`) to `Outfit` and `DM Sans` fonts, Material Symbols icons, and clean vanilla CSS variables.
- **Profile & Onboarding Form:** Reorganized `templates/onboarding.html` into dedicated **Body Metrics** and **Lifestyle & Goals** sections with custom select styling while preserving all Jinja2 pre-fill logic.
- **Chart & Log Styling:** Updated the Chart.js weight progress line graph and weight history delete buttons in `static/js/dashboard.js` to match the green/earth palette in both light and dark modes.

### Fixed
- Fixed a CSS reset selector typo (`- {` -> `* {`) in `templates/base.html`.
- Verified all existing Jinja2 variables, form element IDs, and backend REST API contracts remain untouched and fully functional.

---

## [0.1.0] - Week 1 & Week 2 Foundation (`khizar-foundation`)

### Added
- Initial Flask application structure (`app.py`, `models.py`, `routes/auth.py`).
- Local SQLite database (`instance/nutrisync.db`) with `users`, `food_logs`, `workout_logs`, and `weight_history` tables.
- Email/password authentication with Werkzeug password hashing and Flask-Login session management (`/signup`, `/login`, `/logout`).
- Biometric onboarding form (`/onboarding`) collecting age, gender, height, weight, goal, gym access, and activity level.
- Initial dashboard shell and asynchronous frontend scripts (`static/js/auth.js`, `static/js/dashboard.js`).
- REST API endpoints for authentication, user profile, logs, and weight tracking.