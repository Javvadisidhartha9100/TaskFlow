# TaskFlow - Your Complete Task & Work Hours Manager

> A modern, beautiful web application for managing reminders, calendar events, and tracking work hours with Excel integration.

![TaskFlow](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-18.3.1-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06b6d4)

## ✨ Features

### 🔐 Authentication
- **Google OAuth 2.0** - Secure login with Google account
- **Demo Mode** - Try the app instantly without setup
- **Session Management** - Automatic user state persistence

### 📝 Reminders & Todos
- Create, edit, and delete reminders and todos
- Three reminder types: Reminder, Birthday, Event
- Daily todo tracking with completion status
- Quick add functionality from home page
- Today's focus with active todos display

### 📅 Calendar Management
- Full month calendar view with navigation
- Click any date to add/view reminders
- Color-coded reminder types (purple, pink, golden)
- Time selection for reminders
- Reminder preview on calendar dates
- Sticky date details sidebar

### ⏱️ Work Hours Tracking
- Log work sessions with start/end times
- Automatic duration calculation
- Configurable hourly rates
- Total hours and earnings calculation
- Analytics dashboard with charts:
  - Bar chart: Hours & earnings by date
  - Pie chart: Hours distribution by rate

### 💾 Data Management
- **LocalStorage**: Instant data persistence
- **Excel Export**: Download all data with multiple sheets
- **Excel Import**: Restore data from exported files
- Three data sheets: Reminders, Todos, Work Sessions

### 📱 Responsive Design
- Mobile-first approach
- Tablet optimized layouts
- Desktop enhanced features
- Touch-friendly interactions
- Works on all modern browsers

### 🎨 Modern Design
- Beautiful purple and golden color scheme
- Smooth animations and transitions
- Professional typography (Inter font)
- Dark mode support (CSS variables)
- Accessible UI patterns

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- pnpm (or npm/yarn)
- Google account (optional, for real sign-in)

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev
```

The app runs at `http://localhost:8080`

### Configuration (Optional)

To use your own Google account for login:

1. Get Google OAuth Client ID from [Google Cloud Console](https://console.cloud.google.com/)
2. Create `.env.local`:
   ```
   VITE_GOOGLE_CLIENT_ID=your_client_id_here
   ```
3. Add `http://localhost:8080` to authorized origins
4. Refresh the browser

**Or just click "Try Demo Mode" to explore immediately!**

## 📚 Documentation

- **[QUICKSTART.md](./QUICKSTART.md)** - Get started in 5 minutes
- **[SETUP.md](./SETUP.md)** - Detailed setup and configuration
- **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** - Technical architecture

## 🏗️ Project Structure

```
TaskFlow/
├── client/                      # React frontend
│   ├── contexts/
│   │   ├── AuthContext.tsx      # Authentication state
│   │   └── DataContext.tsx      # Data management (reminders, todos, work)
│   ├── layouts/
│   │   └── MainLayout.tsx       # Main app layout with navigation
│   ├── pages/
│   │   ├── Login.tsx            # Google OAuth login page
│   │   ├── Home.tsx             # Daily overview dashboard
│   │   ├── Calendar.tsx         # Calendar with reminder management
│   │   ├── WorkHours.tsx        # Work tracking and analytics
│   │   ├── NotFound.tsx         # 404 page
│   │   └── Index.tsx            # Root page
│   ├── components/              # Reusable components
│   ├── App.tsx                  # App component with routing
│   └── global.css               # Global styles and theme
├── server/                      # Express backend (optional)
├── public/                      # Static assets
├── QUICKSTART.md               # Quick start guide
├── SETUP.md                    # Detailed setup guide
├── IMPLEMENTATION_SUMMARY.md   # Technical details
├── README.md                   # This file
└── package.json                # Dependencies
```

## 🎨 Design System

### Colors
- **Primary**: Purple `#4f46e5` - Main actions
- **Secondary**: Golden Yellow `#fbbf24` - Secondary actions  
- **Background**: Light Lavender `#f5f3ff` - Main background
- **Cards**: White `#ffffff` - Content containers
- **Text**: Dark Gray `#0f1725` - Primary text
- **Muted**: Light Gray `#9ca3af` - Secondary text

### Typography
- **Font Family**: Inter
- **Headings**: Bold (700-800)
- **Body**: Regular (400)
- **Small**: Semibold (600)

### Components
- Rounded corners: 0.75rem (12px)
- Shadows: Subtle drop shadows
- Spacing: 8px base unit system
- Animations: Smooth transitions (200-300ms)

## 🔧 Technology Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS 3** - Styling
- **React Router 6** - Routing
- **React Context** - State management

### Libraries
- **@react-oauth/google** - Google OAuth integration
- **recharts** - Charts and graphs
- **lucide-react** - Icons
- **date-fns** - Date manipulation
- **xlsx** - Excel file handling
- **Radix UI** - UI components

### Backend
- **Express** - API server (optional)
- **Node.js** - Runtime

## 📊 Data Models

### Reminder
```typescript
{
  id: string;
  title: string;
  description?: string;
  date: string;              // ISO date
  time?: string;             // HH:MM
  type: 'reminder' | 'birthday' | 'event';
  completed: boolean;
}
```

### TodoItem
```typescript
{
  id: string;
  title: string;
  description?: string;
  dueDate: string;           // ISO date
  completed: boolean;
}
```

### WorkSession
```typescript
{
  id: string;
  date: string;              // ISO date
  startTime: string;         // HH:MM
  endTime: string;           // HH:MM
  duration: number;          // In hours
  hourlyRate: number;        // Per hour
  notes?: string;
}
```

## 🎯 Usage Guide

### Home Page
1. **Welcome Section** - Personalized greeting based on time of day
2. **Statistics Dashboard** - Shows tasks, reminders, and work hours
3. **Today's Todos** - Quick add and track daily tasks
4. **Today's Reminders** - Manage daily reminders

### Calendar Page
1. **Month View** - Browse any month
2. **Click Date** - Select date to view/add reminders
3. **Add Reminder** - Modal form with title, type, and time
4. **Details Sidebar** - Shows all reminders for selected date

### Work Hours Page
1. **Quick Stats** - Total hours, earnings, and sessions
2. **Analytics** - Visual charts of work data
3. **Add Session** - Log work with date, times, and rate
4. **History Table** - View all work sessions
5. **Import/Export** - Backup and restore data

## 💾 Data Persistence

### Local Storage
- Automatic save on every change
- Survives browser refresh
- Browser-level security
- Cleared when browser cache is cleared

### Excel Files
- Export anytime from Work Hours page
- Contains three sheets: Reminders, Todos, Work Sessions
- Can be imported back to restore all data
- Portable between devices

## 🔐 Security & Privacy

- ✅ All data stored locally on your device
- ✅ Excel files saved to your computer
- ✅ Google OAuth only for authentication
- ✅ No server-side data storage
- ✅ No tracking or analytics
- ✅ No ads or third-party scripts

## 📱 Browser Support

- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)
- ✅ Tablets (iPad, Android tablets)

## 🚀 Production Deployment

### Build
```bash
pnpm build
```

### Deploy to Netlify
1. Connect your GitHub repository
2. Set `VITE_GOOGLE_CLIENT_ID` in environment variables
3. Deploy automatic builds on push

### Deploy to Vercel
1. Import project from GitHub
2. Set environment variables
3. Auto-deploy on push

### Traditional Hosting
1. Run `pnpm build`
2. Upload `dist/spa/` folder to web server
3. Configure server for SPA routing

## 🎓 Development

### Available Scripts
```bash
pnpm dev         # Start development server
pnpm build       # Build for production
pnpm start       # Start production server
pnpm test        # Run tests
pnpm typecheck   # Check TypeScript
```

### Development Server
- Runs on `http://localhost:8080`
- Hot module reloading
- TypeScript compilation
- CSS processing with PostCSS

### Building for Production
```bash
pnpm build
# Output: dist/spa/ (frontend) and dist/server/ (backend)
```

## 🐛 Troubleshooting

### Google Login Not Working
- [ ] Verify `.env.local` has correct Client ID
- [ ] Check `http://localhost:8080` in authorized origins
- [ ] Refresh browser (Ctrl+F5)
- [ ] Clear browser cache

### Data Not Saving
- [ ] Check LocalStorage is enabled
- [ ] Not using private/incognito mode
- [ ] Browser storage not full
- [ ] No JavaScript errors in console

### Excel Import/Export Issues
- [ ] File is XLSX format (not XLS)
- [ ] File exported from TaskFlow
- [ ] Contains required sheets (Reminders, Todos, Work Sessions)
- [ ] Not corrupted

## 🎉 What's Included

✅ Complete authentication system
✅ Three main feature pages
✅ Modern, responsive design
✅ Data persistence with LocalStorage
✅ Excel import/export
✅ Analytics and charts
✅ Demo mode for testing
✅ TypeScript for type safety
✅ Production-ready code
✅ Comprehensive documentation

## 📈 Roadmap

Future enhancements:
- Cloud sync (Firebase/Supabase)
- Push notifications
- Recurring reminders
- Collaboration features
- Mobile app (React Native)
- Advanced analytics
- Invoice generation
- Google Calendar sync
- Offline PWA support

## 📄 License

MIT License - Feel free to use this project for personal or commercial use.

## 👨‍💻 Built With

Built using React, TypeScript, Tailwind CSS, and modern web technologies.

---

## 🚀 Get Started Now!

1. **Start the dev server** - `pnpm dev`
2. **Open the browser** - `http://localhost:8080`
3. **Click "Try Demo Mode"** - Explore without setup
4. **Or set up Google OAuth** - For real account usage

---

**Questions?** Check [QUICKSTART.md](./QUICKSTART.md) or [SETUP.md](./SETUP.md) for detailed instructions.

**Ready to organize your life?** Let's go! 🎉

---

**Made with ❤️ using React, TypeScript, and Tailwind CSS**
