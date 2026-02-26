import { useData } from "@/contexts/DataContext";
import {
  format,
  subDays,
  startOfMonth,
  endOfMonth,
  parseISO,
  isAfter,
} from "date-fns";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  Calendar,
  Clock,
  Target,
  Zap,
  AlertCircle,
} from "lucide-react";

export default function Analytics() {
  const { todos, reminders, workSessions, goals, recurringTasks } = useData();

  // Calculate metrics
  const today = new Date();
  const thisMonth = startOfMonth(today);
  const monthEnd = endOfMonth(today);

  // Last 30 days data
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = subDays(today, 29 - i);
    return format(date, "yyyy-MM-dd");
  });

  // Completed todos per day
  const todoCompletionByDay = last30Days.map((date) => {
    const completed = todos.filter(
      (t) => t.dueDate === date && t.completed,
    ).length;
    const total = todos.filter((t) => t.dueDate === date).length;
    return {
      date: format(parseISO(date), "MMM d"),
      completed,
      total: total || undefined,
      rate: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  });

  // Work hours per day
  const workHoursByDay = last30Days.map((date) => {
    const hours = workSessions
      .filter((s) => s.date === date)
      .reduce((sum, s) => sum + s.duration, 0);
    return {
      date: format(parseISO(date), "MMM d"),
      hours: parseFloat(hours.toFixed(1)),
    };
  });

  // Earnings by week
  const weekEarnings = Array.from({ length: 4 }, (_, i) => {
    const startDate = subDays(today, 28 - i * 7);
    const endDate = subDays(today, 21 - i * 7);
    const earnings = workSessions
      .filter((s) => {
        const sessionDate = parseISO(s.date);
        return isAfter(sessionDate, startDate) && isAfter(endDate, sessionDate);
      })
      .reduce((sum, s) => sum + s.duration * s.hourlyRate, 0);
    return {
      week: `W${i + 1}`,
      earnings: parseFloat(earnings.toFixed(2)),
    };
  });

  // Goal progress by category
  const goalsByCategory = {
    productivity: goals.filter((g) => g.category === "productivity"),
    health: goals.filter((g) => g.category === "health"),
    learning: goals.filter((g) => g.category === "learning"),
    financial: goals.filter((g) => g.category === "financial"),
    personal: goals.filter((g) => g.category === "personal"),
  };

  const goalCategoryData = Object.entries(goalsByCategory).map(
    ([category, categoryGoals]) => ({
      name: category.charAt(0).toUpperCase() + category.slice(1),
      active: categoryGoals.filter((g) => !g.completed).length,
      completed: categoryGoals.filter((g) => g.completed).length,
    }),
  );

  // Overall stats
  const totalTodos = todos.length;
  const completedTodos = todos.filter((t) => t.completed).length;
  const completionRate =
    totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

  const totalReminders = reminders.length;
  const handledReminders = reminders.filter((r) => r.completed).length;
  const reminderRate =
    totalReminders > 0
      ? Math.round((handledReminders / totalReminders) * 100)
      : 0;

  const thisMonthHours = workSessions
    .filter((s) => {
      const sessionDate = parseISO(s.date);
      return isAfter(sessionDate, thisMonth) && isAfter(monthEnd, sessionDate);
    })
    .reduce((sum, s) => sum + s.duration, 0);

  const thisMonthEarnings = workSessions
    .filter((s) => {
      const sessionDate = parseISO(s.date);
      return isAfter(sessionDate, thisMonth) && isAfter(monthEnd, sessionDate);
    })
    .reduce((sum, s) => sum + s.duration * s.hourlyRate, 0);

  const activeGoals = goals.filter((g) => !g.completed);
  const avgGoalProgress =
    activeGoals.length > 0
      ? Math.round(
          activeGoals.reduce((sum, g) => sum + g.progress, 0) /
            activeGoals.length,
        )
      : 0;

  const COLORS = ["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

  return (
    <div className="space-y-4 sm:space-y-6 md:space-y-8">
      {/* Header */}
      <div className="animate-fade-in bg-gradient-to-r from-primary-50 via-accent-50 to-primary-50 rounded-2xl p-4 sm:p-6 md:p-8 border border-primary-200 shadow-lg hover:shadow-xl transition-shadow duration-300">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
          Analytics & Insights
        </h1>
        <p className="text-sm sm:text-base md:text-lg text-muted-foreground">
          Track your productivity, progress, and performance
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
        {/* Completion Rate */}
        <div
          className="animate-fade-in-up group bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-3 sm:p-4 md:p-5 border border-blue-200 shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300"
          style={{ animationDelay: "0.1s" }}
        >
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <h3 className="text-xs font-semibold text-blue-600 uppercase tracking-wide">
              Completion Rate
            </h3>
            <Target className="w-3 sm:w-4 h-3 sm:h-4 text-blue-600 group-hover:animate-pulse" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-blue-900">
            {completionRate}%
          </p>
          <p className="text-xs text-blue-700 mt-1 sm:mt-2 font-medium">
            {completedTodos}/{totalTodos} tasks
          </p>
        </div>

        {/* Reminder Handling */}
        <div
          className="animate-fade-in-up group bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-3 sm:p-4 md:p-5 border border-purple-200 shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300"
          style={{ animationDelay: "0.15s" }}
        >
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <h3 className="text-xs font-semibold text-purple-600 uppercase tracking-wide">
              Reminders
            </h3>
            <Calendar className="w-3 sm:w-4 h-3 sm:h-4 text-purple-600 group-hover:animate-pulse" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-purple-900">
            {reminderRate}%
          </p>
          <p className="text-xs text-purple-700 mt-1 sm:mt-2 font-medium">
            {handledReminders}/{totalReminders} handled
          </p>
        </div>

        {/* This Month Hours */}
        <div
          className="animate-fade-in-up group bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-3 sm:p-4 md:p-5 border border-orange-200 shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <h3 className="text-xs font-semibold text-orange-600 uppercase tracking-wide">
              Work This Month
            </h3>
            <Clock className="w-3 sm:w-4 h-3 sm:h-4 text-orange-600 group-hover:animate-pulse" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-orange-900">
            {thisMonthHours.toFixed(1)}h
          </p>
          <p className="text-xs text-orange-700 mt-1 sm:mt-2 font-medium">
            ${thisMonthEarnings.toFixed(0)} earned
          </p>
        </div>

        {/* Goal Progress */}
        <div
          className="animate-fade-in-up group bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-3 sm:p-4 md:p-5 border border-green-200 shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300"
          style={{ animationDelay: "0.25s" }}
        >
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <h3 className="text-xs font-semibold text-green-600 uppercase tracking-wide">
              Avg Goal Progress
            </h3>
            <TrendingUp className="w-3 sm:w-4 h-3 sm:h-4 text-green-600 group-hover:animate-pulse" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-green-900">
            {avgGoalProgress}%
          </p>
          <p className="text-xs text-green-700 mt-1 sm:mt-2 font-medium">
            {activeGoals.length} active goals
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
        {/* Todo Completion Trend */}
        <div
          className="animate-fade-in-up bg-white rounded-xl p-4 sm:p-5 md:p-6 border border-border shadow-md hover:shadow-lg transition-shadow duration-300"
          style={{ animationDelay: "0.3s" }}
        >
          <h2 className="text-lg sm:text-xl font-bold text-foreground mb-4 sm:mb-6 flex items-center gap-2">
            <TrendingUp className="w-4 sm:w-5 h-4 sm:h-5 text-primary" />
            Task Completion (30 Days)
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={todoCompletionByDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="rate"
                stroke="#6366f1"
                name="Completion %"
                strokeWidth={2}
                dot={{ fill: "#6366f1" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Work Hours Trend */}
        <div
          className="animate-fade-in-up bg-white rounded-xl p-4 sm:p-5 md:p-6 border border-border shadow-md hover:shadow-lg transition-shadow duration-300"
          style={{ animationDelay: "0.35s" }}
        >
          <h2 className="text-lg sm:text-xl font-bold text-foreground mb-4 sm:mb-6 flex items-center gap-2">
            <Clock className="w-4 sm:w-5 h-4 sm:h-5 text-orange-600" />
            Work Hours (30 Days)
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={workHoursByDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                }}
              />
              <Bar
                dataKey="hours"
                fill="#f97316"
                name="Hours"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Additional Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
        {/* Weekly Earnings */}
        <div
          className="animate-fade-in-up bg-white rounded-xl p-4 sm:p-5 md:p-6 border border-border shadow-md hover:shadow-lg transition-shadow duration-300"
          style={{ animationDelay: "0.4s" }}
        >
          <h2 className="text-lg sm:text-xl font-bold text-foreground mb-4 sm:mb-6 flex items-center gap-2">
            <TrendingUp className="w-4 sm:w-5 h-4 sm:h-5 text-green-600" />
            Weekly Earnings
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={weekEarnings}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                }}
                formatter={(value) => `$${value}`}
              />
              <Bar
                dataKey="earnings"
                fill="#10b981"
                name="Earnings"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Goals by Category */}
        <div
          className="animate-fade-in-up bg-white rounded-xl p-4 sm:p-5 md:p-6 border border-border shadow-md hover:shadow-lg transition-shadow duration-300"
          style={{ animationDelay: "0.45s" }}
        >
          <h2 className="text-lg sm:text-xl font-bold text-foreground mb-4 sm:mb-6 flex items-center gap-2">
            <Target className="w-4 sm:w-5 h-4 sm:h-5 text-primary" />
            Goals by Category
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={goalCategoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                }}
              />
              <Legend />
              <Bar
                dataKey="active"
                fill="#6366f1"
                name="Active"
                radius={[8, 8, 0, 0]}
              />
              <Bar
                dataKey="completed"
                fill="#10b981"
                name="Completed"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="animate-fade-in-up bg-gradient-to-r from-primary-50 to-accent-50 rounded-xl p-4 sm:p-6 md:p-8 border border-primary-200 shadow-md">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-4 sm:mb-6">
          Summary Statistics
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-3 gap-3 sm:gap-6 text-sm">
          <div className="space-y-1 sm:space-y-2">
            <p className="text-xs sm:text-sm text-muted-foreground">
              Total Todos
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-primary">
              {totalTodos}
            </p>
          </div>
          <div className="space-y-1 sm:space-y-2">
            <p className="text-xs sm:text-sm text-muted-foreground">
              Total Reminders
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-accent">
              {totalReminders}
            </p>
          </div>
          <div className="space-y-1 sm:space-y-2">
            <p className="text-xs sm:text-sm text-muted-foreground">
              Active Goals
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-secondary">
              {activeGoals.length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
