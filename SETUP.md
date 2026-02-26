# TaskFlow - Setup Guide

## Overview

TaskFlow is a modern web application for managing reminders, calendar events, and tracking work hours. All data is stored locally on your device and can be exported to Excel files.

## Features

- ✅ **Google Login**: Secure authentication via Google OAuth
- 📝 **Reminders & Todos**: Track daily reminders and todo items
- 📅 **Calendar**: View and manage reminders, birthdays, and events on a calendar
- ⏱️ **Work Hours Tracking**: Log work sessions and calculate earnings
- 💾 **Excel Integration**: Export and import data from Excel files
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices

## Quick Start

### 1. Install Dependencies

The project uses pnpm as the package manager:

```bash
pnpm install
```

### 2. Configure Google OAuth

TaskFlow uses Google OAuth 2.0 for authentication. Follow these steps:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Enable the "Google+ API"
4. Go to "Credentials" and create a new "OAuth 2.0 Client ID"
5. Choose "Web application" as the application type
6. Add authorized JavaScript origins:
   - `http://localhost:8080` (for local development)
   - Your production domain (when deploying)
7. Copy your **Client ID**
8. Create a `.env.local` file in the root directory:

```
VITE_GOOGLE_CLIENT_ID=your_client_id_here
```

### 3. Start Development Server

```bash
pnpm dev
```

The app will run at `http://localhost:8080`

### 4. Build for Production

```bash
pnpm build
```

This creates an optimized build in the `dist/` directory.

## Usage

### Home Page
- View today's reminders and todo items
- Add, complete, or delete todos
- Add, complete, or delete reminders (types: reminder, birthday, event)
- See summary statistics

### Calendar Page
- View all reminders on a calendar
- Click any date to see reminders for that day
- Add new reminders by selecting a date and clicking "Add Reminder"
- See reminder types with color coding

### Work Hours Page
- Log work sessions with start time, end time, and hourly rate
- View charts showing work hours and earnings by date
- Track total hours worked and total earnings
- Export data to Excel files
- Import data from Excel files

## Data Storage

All data is stored in two places:

1. **Browser LocalStorage**: For immediate access and functionality
2. **Excel Files**: Download and backup your data anytime

### Export Data
Go to Work Hours page → Click "Export to Excel" → A file will be downloaded with all your reminders, todos, and work sessions

### Import Data
Go to Work Hours page → Click "Import from Excel" → Select an Excel file exported from TaskFlow

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID | `12345...xyz.apps.googleusercontent.com` |

## Project Structure

```
client/
├── pages/           # Route components (Home, Calendar, WorkHours, Login)
├── components/      # Reusable UI components
├── contexts/        # Auth and Data contexts
├── layouts/         # Layout components
└── global.css       # Global styles and theme

server/             # Express server (optional)
shared/             # Shared types and utilities
```

## Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS 3
- **UI Components**: Radix UI + Lucide Icons
- **Charts**: Recharts
- **Authentication**: Google OAuth 2.0
- **Data Persistence**: LocalStorage + Excel (XLSX)
- **Routing**: React Router 6

## Troubleshooting

### Google Login Not Working
- Verify your `VITE_GOOGLE_CLIENT_ID` is set correctly
- Ensure `http://localhost:8080` is in your Google OAuth authorized origins
- Check browser console for error messages

### Data Not Persisting
- Make sure browser LocalStorage is enabled
- Check if you're using private/incognito mode (data is cleared on close)
- Export to Excel to create a backup

### Excel Import/Export Issues
- Ensure the Excel file was exported from TaskFlow
- File must contain sheets named "Reminders", "Todos", and "Work Sessions"
- Use XLSX format (.xlsx), not older XLS format

## Deployment

The app can be deployed to:

- **Netlify**: Connect your repository and deploy automatically
- **Vercel**: Similar to Netlify with easy setup
- **Traditional Hosting**: Build with `pnpm build` and serve the `dist/spa/` folder

## Support

For issues or feature requests, please check the browser console for error messages and ensure all environment variables are properly configured.

---

**Built with ❤️ using React + Tailwind CSS**
