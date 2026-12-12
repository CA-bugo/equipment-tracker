# Equipment Tracker

A React application for tracking equipment and current employee assignments. This version is a single-browser application, suitable for learning and portfolio demonstrations. It does not have authentication, a server, or a shared company database.

## Run

From this folder:

```powershell
npm install
npm run dev
```

Open the local URL printed in your terminal. Stop with Ctrl+C.

```powershell
npm test
npm run build
npm run preview
```

The tests check saved data, storage failures, combined search filters, and CSV escaping. The build produces the static application in `dist/`.

## Deployment

Import this repository into Vercel as a Vite project. Use the repository root as the root directory, `npm run build` as the build command, and `dist` as the output directory. No environment variables are needed for this browser-only version.

Production and localhost store separate inventories because browser storage is scoped to the site's origin. A deployment does not upload your locally saved inventory.

## Features

- Add and edit equipment names and categories.
- Assign an available asset to an employee; record its return.
- Delete assets after confirmation.
- Search by equipment name, asset ID, category, or employee.
- Filter by category and availability; see inventory summary counts.
- Export the currently filtered rows as CSV. Clear filters to export everything.
- Persist changes using localStorage, including an empty inventory.
- Responsive layout, labeled controls, and keyboard-accessible confirmation dialogs.

Three sample assets appear on first use. You can edit or delete them. Assignments represent current custody; this version does not keep a historical audit log.

## Data storage

Inventory is stored under `equipment-tracker.inventory.v1` in your browser. Use the same browser and local URL to see it again. Clearing site data removes it; private browsing may discard it. Separate tabs do not synchronize live, so use one tab for updates. CSV is a report export; there is no import/restore feature yet.

If storage is unavailable or saved records are invalid, a visible warning explains the issue. Invalid saved data is not overwritten automatically. Export any changes before closing that tab.

## Folder structure

```text
equipment-tracker/
  index.html
  package.json
  src/
    main.jsx                       Starts React
    App.jsx                        Renders the main page
    features/equipment/
      EquipmentPage.jsx            State, filters, and user actions
      inventory.js                 Storage, search, and CSV helpers
      components/
        EquipmentForm.jsx          Add/edit form and validation
        InventoryTable.jsx         Inventory rows and action buttons
      data/equipment.js            First-use sample inventory
    styles/global.css              Shared and responsive styles
  tests/inventory.test.js           Data handling tests
```

## Learn the code step by step

1. Start at `main.jsx`: React attaches `App` to the root HTML element.
2. `App.jsx` renders `EquipmentPage`.
3. `useState` in the page remembers inventory, filters, and the item being edited.
4. The page passes functions into child components as props. Submitting `EquipmentForm` calls `onSave`.
5. State updates create a new array with spread syntax, `map`, or `filter`; React then renders the updated table and summary.
6. `useEffect` saves inventory when it changes. `loadInventory` reads and validates saved records at startup.
7. `filterInventory` selects matching rows without changing the original array.
8. Assignment, return, and deletion use a native dialog so you can confirm or cancel before changing data.

Practice: add a category option in the form, then create, assign, return, edit, and delete an asset. Refresh after each operation to check persistence. Search for an employee and export those results.

For a shared company deployment, the next phase needs a backend database, user authentication, server-enforced permissions, and assignment history.
