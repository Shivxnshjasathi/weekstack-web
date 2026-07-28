# Hepta (Weekstack PWA)

Hepta is a personal productivity Progressive Web Application (PWA) designed to help you manage tasks, calendar events, milestones, and daily notes seamlessly.

## Key Features

- **Task Management**: Keep track of your subtasks, recurring tasks, and morning intentions.
- **Milestone Tracking**: Plan and track monthly milestones.
- **Calendar Events**: Manage your daily events with a built-in calendar view.
- **Daily Notes**: Write down personal and work notes for each day.
- **Offline Capabilities**: Built with offline-first support using Dexie (IndexedDB wrapper) for fast and reliable data storage locally.
- **Smooth Animations**: Enhances user experience with fluid page transitions and interactions using Framer Motion.
- **PWA Support**: Installable as a progressive web application on both mobile and desktop environments.

## Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Routing**: [React Router](https://reactrouter.com/)
- **Local Database**: [Dexie.js](https://dexie.org/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Date Utilities**: [date-fns](https://date-fns.org/)

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn or pnpm

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd hepta
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Development

To start the development server with Hot Module Replacement (HMR):

```bash
npm run dev
```

### Build

To build the application for production:

```bash
npm run build
```

This will create a `dist` folder containing the compiled assets and the PWA service worker.

### Linting

To run the linter (using oxlint):

```bash
npm run lint
```
