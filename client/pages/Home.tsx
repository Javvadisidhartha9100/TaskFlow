import { useData } from "@/contexts/DataContext";
import { useAuth } from "@/contexts/AuthContext";
import { Calendar, Bell, CheckCircle2, Circle, Plus, Trash2, Clock, TrendingUp } from "lucide-react";
import { useState } from "react";
import { format, subDays, isAfter, parseISO } from "date-fns";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Morning";
  if (hour < 18) return "Afternoon";
  return "Evening";
}

export default function Home() {
  const { user } = useAuth();
  const {
    todos,
    reminders,
    getTodayTodos,
    getTodayReminders,
    addTodo,
    updateTodo,
    deleteTodo,
    addReminder,
    updateReminder,
    deleteReminder,
    getTotalWorkHours,
    getTotalEarnings,
    workSessions,
  } = useData();

  const [showAddTodo, setShowAddTodo] = useState(false);
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [newReminderTitle, setNewReminderTitle] = useState("");
  const [newReminderType, setNewReminderType] = useState<"reminder" | "birthday" | "event">("reminder");

  const todayTodos = getTodayTodos();
  const todayReminders = getTodayReminders();
  const totalHours = getTotalWorkHours();
  const totalEarnings = getTotalEarnings();

  const handleAddTodo = () => {
    if (newTodoTitle.trim()) {
      const today = new Date().toISOString().split("T")[0];
      addTodo({
        title: newTodoTitle,
        dueDate: today,
        completed: false,
      });
      setNewTodoTitle("");
      setShowAddTodo(false);
    }
  };

  const handleAddReminder = () => {
    if (newReminderTitle.trim()) {
      const today = new Date().toISOString().split("T")[0];
      addReminder({
        title: newReminderTitle,
        date: today,
        type: newReminderType,
        completed: false,
      });
      setNewReminderTitle("");
      setNewReminderType("reminder");
      setShowAddReminder(false);
    }
  };

  const completedTodosCount = todayTodos.filter((t) => t.completed).length;
  const completedRemindersCount = todayReminders.filter((r) => r.completed).length;

  // Calculate comprehensive metrics
  const weekStart = subDays(new Date(), 7);
  const weekTodos = todos.filter((t) => {
    const dueDate = parseISO(t.dueDate);
    return isAfter(dueDate, weekStart);
  });
  const weekCompletedTodos = weekTodos.filter((t) => t.completed).length;

  // Completion rates
  const todoCompletionRate = todayTodos.length > 0 
    ? Math.round((completedTodosCount / todayTodos.length) * 100) 
    : 0;
  const reminderCompletionRate = todayReminders.length > 0 
    ? Math.round((completedRemindersCount / todayReminders.length) * 100) 
    : 0;

  // Weekly completion rate
  const weekCompletionRate = weekTodos.length > 0 
    ? Math.round((weekCompletedTodos / weekTodos.length) * 100) 
    : 0;

  // Work hours this week
  const weekHours = workSessions
    .filter((session) => {
      const sessionDate = parseISO(session.date);
      return isAfter(sessionDate, weekStart);
    })
    .reduce((sum, session) => sum + session.duration, 0);

  // Today's focus metric
  const totalTasksToday = todayTodos.length + todayReminders.length;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome Section */}
      <div className="animate-fade-in bg-gradient-to-r from-primary-50 via-accent-50 to-primary-50 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 border border-primary-200 shadow-lg hover:shadow-xl transition-shadow duration-300">
        <div className="space-y-1 sm:space-y-2">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-1 sm:mb-2">
            Good {getGreeting()}, {user?.name?.split(" ")[0]}! 👋
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground">
            Here's your productivity snapshot for today
          </p>
        </div>
      </div>

      {/* Primary Stats Grid - Responsive */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
        {/* Today's Tasks Card */}
        <div className="animate-fade-in-up group bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg sm:rounded-xl p-3 sm:p-4 md:p-5 border border-blue-200 shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-default" style={{ animationDelay: "0.1s" }}>
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <h3 className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Today's Tasks</h3>
            <Circle className="w-3 sm:w-4 h-3 sm:h-4 text-blue-600 group-hover:animate-pulse" />
          </div>
          <p className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-900">{completedTodosCount}/{todayTodos.length}</p>
          <div className="mt-2 sm:mt-3 w-full bg-blue-200 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-blue-500 h-2 rounded-full transition-all duration-500 ease-out" style={{ width: `${todoCompletionRate}%` }}></div>
          </div>
          <p className="text-xs text-blue-700 mt-1.5 sm:mt-2 font-medium">{todoCompletionRate}% complete</p>
        </div>

        {/* Reminders Card */}
        <div className="animate-fade-in-up group bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg sm:rounded-xl p-3 sm:p-4 md:p-5 border border-purple-200 shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-default" style={{ animationDelay: "0.15s" }}>
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <h3 className="text-xs font-semibold text-purple-600 uppercase tracking-wide">Reminders</h3>
            <Bell className="w-3 sm:w-4 h-3 sm:h-4 text-purple-600 group-hover:animate-pulse" />
          </div>
          <p className="text-xl sm:text-2xl md:text-3xl font-bold text-purple-900">{completedRemindersCount}/{todayReminders.length}</p>
          <div className="mt-2 sm:mt-3 w-full bg-purple-200 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-purple-500 h-2 rounded-full transition-all duration-500 ease-out" style={{ width: `${reminderCompletionRate}%` }}></div>
          </div>
          <p className="text-xs text-purple-700 mt-1.5 sm:mt-2 font-medium">{reminderCompletionRate}% handled</p>
        </div>

        {/* Work Hours Card */}
        <div className="animate-fade-in-up group bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg sm:rounded-xl p-3 sm:p-4 md:p-5 border border-orange-200 shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-default" style={{ animationDelay: "0.2s" }}>
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <h3 className="text-xs font-semibold text-orange-600 uppercase tracking-wide">Work Hours</h3>
            <Clock className="w-3 sm:w-4 h-3 sm:h-4 text-orange-600 group-hover:animate-pulse" />
          </div>
          <p className="text-xl sm:text-2xl md:text-3xl font-bold text-orange-900">{weekHours.toFixed(1)}h</p>
          <p className="text-xs text-orange-700 mt-2 sm:mt-3 font-medium">this week</p>
        </div>

        {/* Earnings Card */}
        <div className="animate-fade-in-up group bg-gradient-to-br from-green-50 to-green-100 rounded-lg sm:rounded-xl p-3 sm:p-4 md:p-5 border border-green-200 shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-default" style={{ animationDelay: "0.25s" }}>
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <h3 className="text-xs font-semibold text-green-600 uppercase tracking-wide">Earnings</h3>
            <TrendingUp className="w-3 sm:w-4 h-3 sm:h-4 text-green-600 group-hover:animate-pulse" />
          </div>
          <p className="text-xl sm:text-2xl md:text-3xl font-bold text-green-900">${totalEarnings.toFixed(0)}</p>
          <p className="text-xs text-green-700 mt-2 sm:mt-3 font-medium">this month</p>
        </div>
      </div>

      {/* Todos and Reminders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
        {/* Today's Todos */}
        <div className="animate-fade-in-up bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 border border-border shadow-md hover:shadow-lg transition-shadow duration-300" style={{ animationDelay: "0.4s" }}>
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
              <Circle className="w-5 sm:w-6 h-5 sm:h-6 text-primary" />
              Today's Todos
            </h2>
            <button
              onClick={() => setShowAddTodo(true)}
              className="p-2 hover:bg-primary-100 hover:scale-110 rounded-lg transition-all duration-200 text-primary"
              title="Add new todo"
            >
              <Plus className="w-4 sm:w-5 h-4 sm:h-5" />
            </button>
          </div>

          {showAddTodo && (
            <div className="animate-slide-in-right mb-4 p-3 sm:p-4 bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg border border-primary-200">
              <input
                type="text"
                value={newTodoTitle}
                onChange={(e) => setNewTodoTitle(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddTodo()}
                placeholder="Add a new todo..."
                className="w-full px-3 py-2 text-sm border border-primary-300 rounded-lg mb-2 focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  onClick={handleAddTodo}
                  className="flex-1 bg-gradient-to-r from-primary to-accent text-white px-3 sm:px-4 py-2 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium text-sm"
                >
                  Add
                </button>
                <button
                  onClick={() => setShowAddTodo(false)}
                  className="flex-1 bg-white border border-primary-200 px-3 sm:px-4 py-2 rounded-lg hover:bg-primary-50 transition-colors duration-200 font-medium text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {todayTodos.length === 0 ? (
              <p className="text-center text-sm sm:text-base text-muted-foreground py-6 sm:py-8">
                No todos yet. Great way to start the day! 🎉
              </p>
            ) : (
              todayTodos.map((todo, index) => (
                <div
                  key={todo.id}
                  className="animate-fade-in-up flex items-center gap-3 p-3 sm:p-4 bg-gradient-to-r from-primary-50 to-primary-100 hover:from-primary-100 hover:to-primary-150 rounded-lg transition-all duration-300 group border border-primary-200"
                  style={{ animationDelay: `${0.4 + index * 0.05}s` }}
                >
                  <button
                    onClick={() => updateTodo(todo.id, { completed: !todo.completed })}
                    className="flex-shrink-0 text-primary hover:scale-125 transition-transform duration-200"
                  >
                    {todo.completed ? (
                      <CheckCircle2 className="w-6 h-6 animate-bounce-in" />
                    ) : (
                      <Circle className="w-6 h-6" />
                    )}
                  </button>
                  <span
                    className={`flex-1 text-base font-medium transition-all duration-200 ${
                      todo.completed ? "line-through text-muted-foreground" : "text-foreground"
                    }`}
                  >
                    {todo.title}
                  </span>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="p-2 hover:bg-red-100 rounded-lg transition-all duration-200 text-red-600 opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Today's Reminders */}
        <div className="animate-fade-in-up bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 border border-border shadow-md hover:shadow-lg transition-shadow duration-300" style={{ animationDelay: "0.45s" }}>
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
              <Bell className="w-5 sm:w-6 h-5 sm:h-6 text-secondary" />
              Today's Reminders
            </h2>
            <button
              onClick={() => setShowAddReminder(true)}
              className="p-2 hover:bg-secondary-100 hover:scale-110 rounded-lg transition-all duration-200 text-secondary"
              title="Add new reminder"
            >
              <Plus className="w-4 sm:w-5 h-4 sm:h-5" />
            </button>
          </div>

          {showAddReminder && (
            <div className="animate-slide-in-right mb-4 p-3 sm:p-4 bg-gradient-to-br from-secondary-50 to-secondary-100 rounded-lg border border-secondary-200">
              <input
                type="text"
                value={newReminderTitle}
                onChange={(e) => setNewReminderTitle(e.target.value)}
                placeholder="Add a reminder..."
                className="w-full px-3 py-2 text-sm border border-secondary-300 rounded-lg mb-2 focus:outline-none focus:ring-2 focus:ring-secondary bg-white"
                autoFocus
              />
              <select
                value={newReminderType}
                onChange={(e) => setNewReminderType(e.target.value as any)}
                className="w-full px-3 py-2 text-sm border border-secondary-300 rounded-lg mb-2 focus:outline-none focus:ring-2 focus:ring-secondary bg-white"
              >
                <option value="reminder">Reminder</option>
                <option value="birthday">Birthday</option>
                <option value="event">Event</option>
              </select>
              <div className="flex gap-2">
                <button
                  onClick={handleAddReminder}
                  className="flex-1 bg-gradient-to-r from-secondary to-accent text-white px-3 sm:px-4 py-2 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium text-sm"
                >
                  Add
                </button>
                <button
                  onClick={() => setShowAddReminder(false)}
                  className="flex-1 bg-white border border-secondary-200 px-3 sm:px-4 py-2 rounded-lg hover:bg-secondary-50 transition-colors duration-200 font-medium text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {todayReminders.length === 0 ? (
              <p className="text-center text-sm sm:text-base text-muted-foreground py-6 sm:py-8">
                No reminders for today. Enjoy your day! 😊
              </p>
            ) : (
              todayReminders.map((reminder, index) => {
                const typeColors = {
                  reminder: {
                    bg: "from-primary-50 to-primary-100",
                    border: "border-primary-200",
                    text: "text-primary",
                    badge: "bg-primary-200 text-primary-800",
                    hoverBg: "hover:from-primary-100 hover:to-primary-150"
                  },
                  birthday: {
                    bg: "from-pink-50 to-pink-100",
                    border: "border-pink-200",
                    text: "text-pink-600",
                    badge: "bg-pink-200 text-pink-800",
                    hoverBg: "hover:from-pink-100 hover:to-pink-150"
                  },
                  event: {
                    bg: "from-accent-50 to-accent-100",
                    border: "border-accent-200",
                    text: "text-accent",
                    badge: "bg-accent-200 text-accent-800",
                    hoverBg: "hover:from-accent-100 hover:to-accent-150"
                  },
                };
                const colors = typeColors[reminder.type];
                return (
                  <div
                    key={reminder.id}
                    className={`animate-fade-in-up p-4 bg-gradient-to-r ${colors.bg} border ${colors.border} rounded-lg hover:shadow-md ${colors.hoverBg} transition-all duration-300 group`}
                    style={{ animationDelay: `${0.45 + index * 0.05}s` }}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => updateReminder(reminder.id, { completed: !reminder.completed })}
                        className={`flex-shrink-0 mt-0.5 ${colors.text} hover:scale-125 transition-transform duration-200`}
                      >
                        {reminder.completed ? (
                          <CheckCircle2 className="w-5 h-5 animate-bounce-in" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium transition-all duration-200 ${reminder.completed ? "line-through text-muted-foreground" : colors.text}`}>
                          {reminder.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${colors.badge} mr-2`}>
                            {reminder.type.charAt(0).toUpperCase() + reminder.type.slice(1)}
                          </span>
                          {reminder.time && <span>{reminder.time}</span>}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteReminder(reminder.id)}
                        className="p-2 hover:bg-red-100 rounded-lg transition-all duration-200 text-red-600 opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
