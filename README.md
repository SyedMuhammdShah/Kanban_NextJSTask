# Kanban Flow - Task Management Application

Kanban Flow is a full-stack, real-time task management web application built with Next.js 16 App Router, React 19, TypeScript, MongoDB, and Socket.IO. The application features an interactive drag-and-drop Kanban board, real-time collaboration alerts, task assignment, comment feeds, and user authentication.

---

## Table of Contents
1. Setup Instructions
2. Technologies Used
3. Database Architecture
4. Technical Assumptions and Design Decisions
5. Complete Features and User Flow

---

## 1. Setup Instructions

### Prerequisites
- Node.js (v18.17.0 or higher recommended)
- npm (v9.0.0 or higher)
- MongoDB instance (local or MongoDB Atlas connection string)

### Installation Steps
1. Clone the repository and navigate to the project directory:
   ```bash
   cd TaskManagement
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. Build for production:
   ```bash
   npm run build
   npm run start
   ```

---

## 2. Technologies Used

### Frontend
- Next.js 16 (App Router with Turbopack)
- React 19 (Client Components and Server-Side Rendering)
- TypeScript (Strict type checking)
- Redux Toolkit (Synchronous client state management)
- TanStack React Query v5 (Server state caching and optimistic updates)
- Tailwind CSS v4 (Design system styling)
- Shadcn UI / Radix UI (Accessible primitive components)
- @hello-pangea/dnd (Drag and drop list mechanics)
- Socket.IO Client (Real-time WebSockets)

### Backend & Database
- Next.js API Route Handlers
- MongoDB (NoSQL database)
- Mongoose ODM (Object Data Modeling with schema validations)
- Socket.IO Server (Event broadcasting)
- Bcryptjs (Password hashing)
- JWT (Stateless session authentication)

---

## 3. Database Architecture

The application uses MongoDB managed via Mongoose models located in `src/models/`:

### Task Model (`Task`)
- `title` (String, Required): Title of the task.
- `description` (String, Required): Detailed task description.
- `status` (String, Enum: `["todo", "in_progress", "done"]`): Column status.
- `priority` (String, Enum: `["low", "medium", "high", "urgent"]`): Priority level.
- `order` (Number, Required): Sequential position index inside a column.
- `assignedTo` (Object): User subdocument containing `uid`, `displayName`, `photoURL`, and `email`.
- `createdBy` (Object): User subdocument of the task author.
- `createdAt` / `updatedAt` (Timestamps).

### Comment Model (`Comment`)
- `taskId` (ObjectId, Ref: `Task`): Associated task identifier.
- `content` (String, Required): Comment text.
- `author` (Object): User subdocument of the commenter.
- `createdAt` / `updatedAt` (Timestamps).

### User Model (`User`)
- `uid` (String, Unique): Unique user identifier.
- `displayName` (String): User's full name.
- `email` (String, Unique): Email address.
- `password` (String): Hashed password.
- `photoURL` (String): Profile avatar image URL.

---

## 4. Technical Assumptions and Design Decisions

Key architectural decisions and assumptions made during development:

1. **User Registration System**:
   In addition to standard Google OAuth sign-in, a custom registration flow with full name, email, password, and confirmation validations was implemented to support direct email sign-ups. Newly registered users automatically receive a generated profile avatar fallback.

2. **Task Priority Field**:
   A `priority` field (`low`, `medium`, `high`, `urgent`) was integrated into the database schema, task creation forms, side drawer, and board cards to allow priority filtering and visual distinction.

3. **Real-Time Collaboration Toast System**:
   Socket.IO event listeners trigger toast notifications across all connected users when a new task or comment is added. The toast notification provider is stacked at `z-[99999]` so alerts display above modals and sidebars.

---

## 5. Complete Project Features and User Flow

### Features
1. **Authentication**:
   - User Login and Registration with email/password validation.
   - Demo User sign-in support.
   - JWT session management via HTTP cookies and localStorage.
   - Profile popover menu with user metadata and secure logout.

2. **Interactive Kanban Board**:
   - Three status columns: To Do, In Progress, and Done.
   - Drag-and-drop task reordering within columns and status movement between columns.
   - Real-time task searching by title, description, or assigned user.
   - Mobile-responsive column tab switcher for smaller viewports.

3. **Task Lifecycle Management**:
   - Create Task modal matching 600px Figma design specifications.
   - Priority selection (Low, Medium, High, Urgent).
   - Task assignment from synced workspace users list.
   - Edit Task modal pre-filled with existing task data.
   - Task deletion with confirmation dialogs.

4. **Task Side Drawer & Sharing**:
   - Click any card to open a slide-over details drawer.
   - Copy direct task link to clipboard with toast confirmation.
   - Display read-only status and priority badges.

5. **Real-Time Comments**:
   - Dedicated comment feed on task details drawer.
   - Relative time formatting (`N secs ago`, `N mins ago`, `N hours ago`, or creation date).
   - Instant comment submission and real-time socket broadcasting to other connected users.

6. **Real-Time WebSocket Notifications**:
   - Bi-directional Socket.IO integration.
   - Informational toast alerts when team members add tasks or post comments.

### User Flow
1. **Entry**: User visits `/auth/login` or `/auth/register` to authenticate.
2. **Dashboard**: Upon authentication, the user is redirected to `/dashboard`.
3. **Board View**: The user views all tasks categorized under To Do, In Progress, and Done columns.
4. **Task Creation**: Clicking "Create Task" opens the 600px modal to set title, description, status, priority, and assignee.
5. **Task Reordering**: The user drags cards across columns or within a column to update status and order.
6. **Task Details**: Clicking a task card opens the side drawer displaying full details, relative timestamps, and the comments feed.
7. **Task Link Sharing**: Clicking the share button in the drawer copies the direct task URL to the clipboard.
8. **Comments**: The user posts comments in the drawer feed, broadcasting real-time toast notifications to connected teammates.
9. **Task Editing**: Clicking the edit icon opens the pre-filled modal to modify task details or update assignee, status, and priority.
