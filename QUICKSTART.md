# TaskFlow - Quick Start Guide

## Welcome to TaskFlow! 🎉

Your modern reminder, calendar, and work hours tracking application is ready!

## ⚡ 5-Minute Setup

### Step 1: Start the App (Already Running!)
Your development server is already running at `http://localhost:8080`

The app displays a beautiful login page with a Google Sign-In button.

### Step 2: Try Demo Mode (No Setup Required!)
Click the **"Try Demo Mode"** button on the login page to explore the app immediately with a demo account.

### Step 3: Set Up Google OAuth (Optional, for Real Account)

If you want to use your own Google account, follow these steps:

1. **Get Google Client ID**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project (or select existing)
   - Enable "Google+ API"
   - Go to Credentials → Create OAuth 2.0 Client ID
   - Choose "Web application"

2. **Configure Authorized Origins**
   - Add `http://localhost:8080` to authorized JavaScript origins
   - Click "Create"

3. **Set Environment Variable**
   - Copy your Client ID
   - Create a file named `.env.local` in the project root
   - Add this line:
   ```
   VITE_GOOGLE_CLIENT_ID=your_copied_client_id_here
   ```
   - Refresh the browser

4. **Sign In**
   - Now you can click "Sign in with Google" button
   - Google will ask for permission
   - You'll be logged in to TaskFlow!

## 🎯 What You Can Do

### Home Page - Daily Overview
- ✅ See today's tasks and reminders
- ✅ Quickly add new todos
- ✅ Track your daily progress
- ✅ View work hours summary

### Calendar Page - Event Management
- 📅 View a full month calendar
- 🎯 Click any date to add reminders
- 🎂 Add birthdays and events
- 🏷️ Color-coded reminder types
- ⏰ Set times for your reminders

### Work Hours Page - Earnings Tracking
- ⏱️ Log your work sessions
- 💰 Track hourly rates
- 📊 View analytics and charts
- 📥 Export data to Excel
- 📤 Import data from Excel

## 💾 Your Data

**All your data is stored:**
- In your browser (LocalStorage) - immediate access
- In Excel files - for backup and portability

**Export Your Data:**
1. Go to Work Hours page
2. Click "Export to Excel"
3. A file `taskflow-data-[date].xlsx` will download
4. Save it somewhere safe!

**Import Data:**
1. Go to Work Hours page
2. Click "Import from Excel"
3. Select a previously exported TaskFlow Excel file
4. Your data will be restored!

## 🚀 Key Features to Try

### 1. Create a Todo
- Go to Home page
- Click the "+" button next to "Today's Todos"
- Type your task
- Press Enter or click "Add"

### 2. Add a Reminder
- Go to Home page or Calendar page
- Click the "+" button next to "Today's Reminders" or select a date
- Choose the type: Reminder, Birthday, or Event
- Optionally set a time
- Click "Add"

### 3. Log Work Hours
- Go to Work Hours page
- Click "Add Work Session"
- Enter date, start/end times, and hourly rate
- Click "Add Session"
- See your earnings calculate automatically!

### 4. Track Analytics
- Go to Work Hours page
- See charts showing:
  - Hours and earnings by date
  - Distribution by hourly rate
- Track total hours and earnings

## 📱 Works Everywhere

The app is responsive and works on:
- 💻 Desktop computers
- 📱 Tablets
- 📱 Mobile phones
- All modern browsers

## 🎨 Beautiful Design

The app features:
- Modern purple and golden color scheme
- Smooth animations and transitions
- Intuitive user interface
- Professional typography
- Dark mode support

## 📞 Need Help?

### Common Issues

**"Sign in with Google" button not working?**
- Check that you have `.env.local` file with correct Client ID
- Verify `http://localhost:8080` is in authorized origins
- Refresh the browser (Ctrl+F5 for hard refresh)

**Data disappeared after refresh?**
- LocalStorage might be cleared
- Check if you're in private/incognito mode
- Import your Excel file to restore data

**Export to Excel not working?**
- Check browser console for errors
- Make sure you have active data in the app
- Try exporting again

## 🔐 Privacy & Security

- Your data stays on your device (LocalStorage)
- Excel files stay on your computer
- No data is sent to external servers
- Google OAuth only for authentication
- No ads or tracking

## 🎓 Learning Path

1. **Get Familiar** - Use Demo Mode to explore
2. **Add Some Data** - Create todos, reminders, work sessions
3. **Track Progress** - Check analytics and charts
4. **Backup Data** - Export to Excel
5. **Set Up Real Account** - Connect your Google account

## 💡 Pro Tips

- 📅 Use birthdays reminder type for special dates
- 💰 Add your hourly rate when logging work
- 📊 Check charts weekly to see your trends
- 💾 Export data monthly as backup
- ⏰ Set times for important reminders

## 🚀 Ready to Go!

1. Open http://localhost:8080
2. Click "Try Demo Mode"
3. Start organizing your life!

---

**Questions or feedback?** Check SETUP.md for more detailed instructions or IMPLEMENTATION_SUMMARY.md for technical details.

**Happy tracking! 🎉**
