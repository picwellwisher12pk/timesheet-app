## Features

- **User Authentication** - Secure login with NextAuth.js
- **Dashboard View** - Overview of all timesheets with status indicators
- **Timesheet Management** - Create, view, and manage weekly timesheets
- **Task Tracking** - Add, edit, and delete tasks for each day
- **Progress Monitoring** - Visual progress bars showing completion status
- **Filtering & Pagination** - Filter by status and date range, paginated results
- **Responsive Design** - Works seamlessly on desktop and mobile devices
- **Loading States** - Skeleton loaders for better UX
- **Mock Data** - Pre-populated data for testing and demonstration

## Tech Stack

- **Framework:** Next.js 15.5.4 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui + Radix UI
- **Authentication:** NextAuth.js (Auth.js)
- **State Management:** React Hooks
- **Date Handling:** date-fns, react-day-picker

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.x or higher
- **npm** 9.x or higher (or yarn/pnpm I prefer Bun)

## Installation

### 1. Clone the repository

```
git clone <repository-url>
cd timesheet-app
```

### 2. Install dependencies

```
npm install
```

### 3. Set up environment variables

Create a `.env.local` file in the root directory:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-change-this-in-production
```

To generate a secure `NEXTAUTH_SECRET`, run:

```
openssl rand -base64 32
```

### 4. Run the development server

```
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)



## Mock Data

The application uses in-memory mock data for demonstration purposes. No database is required.


### Pre-populated Data

#### Timesheets
- **10 timesheets** spanning different weeks
- Status varies: Completed (40 hrs), Incomplete (1-39 hrs), Missing (0 hrs)
- Week numbers 1-10


### Mock Data Location

All mock data is defined in:
- `lib/mock-data.ts` - Static data arrays
- `lib/mock-api.ts` - API service with CRUD operations

**Note:** Changes made during runtime (add/edit/delete) are stored in memory and will be lost when the server restarts.

### Dashboard Features

- **Timesheet Table:** View all 10 pre-populated timesheets
- **Status Badges:**
  - 🟢 Green = Completed (40 hours)
  - 🟡 Yellow = Incomplete (1-39 hours)
  - 🔴 Red = Missing (0 hours)
- **Actions:**
  - "Create" button for missing timesheets
  - "Update" button for incomplete timesheets
  - "View" button for completed timesheets
- **Filters:**
  - Date range picker
  - Status filter (All, Completed, Incomplete, Missing)
- **Pagination:** 5, 10, or 20 items per page

### Timesheet Detail View

Click any action button to view a timesheet:

- **Week Overview:** See the date range (e.g., "Jan 1 - Jan 7, 2025")
- **Progress Bar:** Visual indicator with percentage and hours tooltip
- **Daily Task List:** Tasks organized by day of the week
- **Task Cards:** Show task name, hours, and project badge
- **Add Task:** Click "+ Add new task" under any day
- **Edit/Delete:** Click the ⋮ menu on any task card

### Adding/Editing Tasks

1. Click "+ Add new task" or edit an existing task
2. Fill in the form:
   - **Task Name:** Description of the work
   - **Project:** Select from dropdown (8 projects available)
   - **Type of Work:** Select from dropdown (8 work types available)
   - **Date:** Auto-filled based on selected day
   - **Hours:** Enter hours worked (0.5 - 24)
3. Click "Add Task" or "Update Task"
4. Progress bar updates automatically

### Navigation

- **Header:** Shows user email and logout button
- **Back Button:** Return to dashboard from detail view
- **Logo/Title:** Click to return to dashboard (when authenticated)

## Available Scripts

### Development

```
npm run dev          # Start development server
```

### Production

```
npm run build        # Build for production
npm run start        # Start production server
```

## API Endpoints

All API routes are available at `http://localhost:3000/api/`

### Timesheets

- `GET /api/timesheets` - Get all timesheets
- `POST /api/timesheets` - Create a new timesheet
- `GET /api/timesheets/[id]` - Get timesheet by ID
- `DELETE /api/timesheets/[id]` - Delete timesheet

### Tasks

- `GET /api/timesheets/[id]/tasks` - Get tasks for a timesheet
- `POST /api/timesheets/[id]/tasks` - Create a task
- `PUT /api/tasks/[id]` - Update a task
- `DELETE /api/tasks/[id]` - Delete a task

### Dropdowns

- `GET /api/projects` - Get project names
- `GET /api/work-types` - Get work type options


## Known Limitations

### Mock Data Limitations

1. **No Persistence:** All changes are lost on server restart
2. **No Database:** Uses in-memory arrays
3. **No Validation:** Limited server-side validation
4. **Single User:** No multi-user support
