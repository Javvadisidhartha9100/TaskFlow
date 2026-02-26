import { useData, WorkSession } from "@/contexts/DataContext";
import { useState, useEffect } from "react";
import {
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  isSameMonth,
  isSameYear,
  eachDayOfInterval,
  eachMonthOfInterval,
} from "date-fns";
import {
  Plus,
  Trash2,
  DollarSign,
  Clock,
  TrendingUp,
  TrendingDown,
  Search,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function WorkHours() {
  const {
    workSessions,
    addWorkSession,
    updateWorkSession,
    deleteWorkSession,
    getTotalWorkHours,
    getTotalEarnings,
    exportToExcel,
    importFromExcel,
  } = useData();
  const [showAddForm, setShowAddForm] = useState(false);
  const [timePeriod, setTimePeriod] = useState<"monthly" | "yearly">("monthly");
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRate, setFilterRate] = useState<string>("all");
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerStartTime, setTimerStartTime] = useState<string | null>(null);
  const [timerRate, setTimerRate] = useState("");
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    startTime: "",
    endTime: "",
    hourlyRate: "",
    notes: "",
  });
  const [fileInput, setFileInput] = useState<File | null>(null);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  // Get unique years from work sessions and include current year
  const sessionYears = Array.from(
    new Set(
      workSessions.map((session) => parseISO(session.date).getFullYear()),
    ),
  );
  const availableYears = Array.from(
    new Set([
      ...sessionYears,
      now.getFullYear(),
      now.getFullYear() - 1,
      now.getFullYear() - 2,
    ]),
  ).sort((a, b) => b - a); // Sort descending

  // Filter sessions based on selected time period and selected month/year
  const filteredSessions = workSessions
    .filter((session) => {
      const sessionDate = parseISO(session.date);
      if (timePeriod === "monthly") {
        return (
          sessionDate.getMonth() === selectedMonth &&
          sessionDate.getFullYear() === selectedYear
        );
      } else {
        return sessionDate.getFullYear() === selectedYear;
      }
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Calculate totals for the selected period
  const totalHours = filteredSessions.reduce(
    (sum, session) => sum + session.duration,
    0,
  );
  const totalEarnings = filteredSessions.reduce(
    (sum, session) => sum + session.duration * session.hourlyRate,
    0,
  );

  const calculateDuration = (startTime: string, endTime: string): number => {
    if (!startTime || !endTime) return 0;
    const [startHour, startMin] = startTime.split(":").map(Number);
    const [endHour, endMin] = endTime.split(":").map(Number);
    const start = startHour * 60 + startMin;
    const end = endHour * 60 + endMin;
    return Math.abs(end - start) / 60;
  };

  const handleAddSession = () => {
    const { date, startTime, endTime, hourlyRate } = formData;
    if (date && startTime && endTime && hourlyRate) {
      const duration = calculateDuration(startTime, endTime);
      addWorkSession({
        date,
        startTime,
        endTime,
        duration,
        hourlyRate: parseFloat(hourlyRate),
        notes: formData.notes || undefined,
      });
      setFormData({
        date: new Date().toISOString().split("T")[0],
        startTime: "",
        endTime: "",
        hourlyRate: "",
        notes: "",
      });
      setShowAddForm(false);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        await importFromExcel(file);
        alert("Data imported successfully!");
      } catch (error) {
        alert("Error importing file. Please check the format.");
        console.error(error);
      }
    }
  };

  // Prepare data for charts based on time period
  const dateChartData = (() => {
    if (timePeriod === "monthly") {
      return filteredSessions.reduce((acc, session) => {
        const existing = acc.find((d) => d.date === session.date);
        if (existing) {
          existing.hours = (existing.hours || 0) + session.duration;
          existing.earnings =
            (existing.earnings || 0) + session.duration * session.hourlyRate;
        } else {
          acc.push({
            date: format(parseISO(session.date), "MMM d"),
            hours: session.duration,
            earnings: session.duration * session.hourlyRate,
          });
        }
        return acc;
      }, [] as any[]);
    } else {
      // Yearly: aggregate by month
      const monthlyData: {
        [key: string]: { hours: number; earnings: number };
      } = {};
      filteredSessions.forEach((session) => {
        const monthKey = format(parseISO(session.date), "MMM");
        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = { hours: 0, earnings: 0 };
        }
        monthlyData[monthKey].hours += session.duration;
        monthlyData[monthKey].earnings += session.duration * session.hourlyRate;
      });
      return Object.entries(monthlyData).map(([month, data]) => ({
        date: month,
        hours: data.hours,
        earnings: data.earnings,
      }));
    }
  })();

  const rateDistribution = filteredSessions.reduce((acc, session) => {
    const existing = acc.find((r) => r.rate === session.hourlyRate);
    if (existing) {
      existing.hours = (existing.hours || 0) + session.duration;
    } else {
      acc.push({
        rate: `$${session.hourlyRate}/hr`,
        hours: session.duration,
      });
    }
    return acc;
  }, [] as any[]);

  // Get unique hourly rates for filter dropdown
  const uniqueRates = Array.from(
    new Set(filteredSessions.map((s) => s.hourlyRate)),
  ).sort((a, b) => a - b);

  // Apply search and rate filter to sessions
  const searchFilteredSessions = filteredSessions.filter((session) => {
    const matchesSearch =
      searchQuery === "" ||
      session.notes?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.startTime.includes(searchQuery) ||
      session.endTime.includes(searchQuery) ||
      format(parseISO(session.date), "MMM d, yyyy")
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    const matchesRate =
      filterRate === "all" || session.hourlyRate.toString() === filterRate;

    return matchesSearch && matchesRate;
  });

  // Calculate previous period data for comparison
  let previousPeriodSessions = [];
  let previousPeriodText = "";

  if (timePeriod === "monthly") {
    const prevMonth = selectedMonth === 0 ? 11 : selectedMonth - 1;
    const prevYear = selectedMonth === 0 ? selectedYear - 1 : selectedYear;
    previousPeriodSessions = workSessions.filter((session) => {
      const sessionDate = parseISO(session.date);
      return (
        sessionDate.getMonth() === prevMonth &&
        sessionDate.getFullYear() === prevYear
      );
    });
    const prevDate = new Date(prevYear, prevMonth, 1);
    previousPeriodText = format(prevDate, "MMMM yyyy");
  } else {
    const prevYear = selectedYear - 1;
    previousPeriodSessions = workSessions.filter((session) => {
      const sessionDate = parseISO(session.date);
      return sessionDate.getFullYear() === prevYear;
    });
    previousPeriodText = `${prevYear}`;
  }

  const prevTotalHours = previousPeriodSessions.reduce(
    (sum, session) => sum + session.duration,
    0,
  );
  const prevTotalEarnings = previousPeriodSessions.reduce(
    (sum, session) => sum + session.duration * session.hourlyRate,
    0,
  );

  // Calculate percentage changes
  const hoursChange =
    prevTotalHours > 0
      ? ((totalHours - prevTotalHours) / prevTotalHours) * 100
      : totalHours > 0
        ? 100
        : 0;
  const earningsChange =
    prevTotalEarnings > 0
      ? ((totalEarnings - prevTotalEarnings) / prevTotalEarnings) * 100
      : totalEarnings > 0
        ? 100
        : 0;

  const colors = ["#4f46e5", "#fbbf24", "#ec4899", "#06b6d4", "#8b5cf6"];

  // Create a date with the selected month and year for formatting
  const selectedDate = new Date(selectedYear, selectedMonth, 1);
  const periodLabel =
    timePeriod === "monthly"
      ? format(selectedDate, "MMMM yyyy")
      : `${selectedYear}`;
  const sessionsCount = filteredSessions.length;
  const periodText =
    timePeriod === "monthly"
      ? format(selectedDate, "MMMM yyyy")
      : `${selectedYear}`;

  // Calculate analytics insights
  const uniqueDatesWorked = new Set(filteredSessions.map((s) => s.date)).size;
  const avgHoursPerDay =
    uniqueDatesWorked > 0 ? totalHours / uniqueDatesWorked : 0;
  const avgEarningsPerHour = totalHours > 0 ? totalEarnings / totalHours : 0;

  // Find busiest period (day in monthly, month in yearly)
  let busiestPeriod = "";
  let maxHours = 0;
  if (timePeriod === "monthly") {
    filteredSessions.forEach((session) => {
      const hours = session.duration;
      if (hours > maxHours) {
        maxHours = hours;
        busiestPeriod = format(parseISO(session.date), "d");
      }
    });
  } else {
    const monthlyHours: { [key: string]: number } = {};
    filteredSessions.forEach((session) => {
      const month = format(parseISO(session.date), "MMM");
      monthlyHours[month] = (monthlyHours[month] || 0) + session.duration;
    });
    Object.entries(monthlyHours).forEach(([month, hours]) => {
      if (hours > maxHours) {
        maxHours = hours;
        busiestPeriod = month;
      }
    });
  }

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-primary-50 to-accent-50 rounded-2xl p-8 border border-primary-200">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Work Hours
            </h1>
            <p className="text-lg text-muted-foreground">
              Track your work sessions and earnings
            </p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <div className="flex gap-2">
              <button
                onClick={() => setTimePeriod("monthly")}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  timePeriod === "monthly"
                    ? "bg-primary text-white"
                    : "bg-white text-foreground border border-border hover:bg-primary-50"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setTimePeriod("yearly")}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  timePeriod === "yearly"
                    ? "bg-primary text-white"
                    : "bg-white text-foreground border border-border hover:bg-primary-50"
                }`}
              >
                Yearly
              </button>
            </div>

            {timePeriod === "monthly" && (
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white text-foreground font-medium"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i} value={i}>
                    {format(new Date(2024, i, 1), "MMMM")}
                  </option>
                ))}
              </select>
            )}

            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white text-foreground font-medium"
            >
              {availableYears.length > 0 ? (
                availableYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))
              ) : (
                <option value={now.getFullYear()}>{now.getFullYear()}</option>
              )}
            </select>
          </div>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-muted-foreground">
              Total Hours
            </h3>
            <div className="bg-primary-100 p-3 rounded-lg">
              <Clock className="w-5 h-5 text-primary" />
            </div>
          </div>
          <p className="text-3xl font-bold text-foreground">
            {totalHours.toFixed(1)}h
          </p>
          <div className="flex items-center gap-2 mt-3">
            {hoursChange !== 0 && (
              <>
                {hoursChange > 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                )}
                <span
                  className={`text-xs font-semibold ${hoursChange > 0 ? "text-green-600" : "text-red-600"}`}
                >
                  {hoursChange > 0 ? "+" : ""}
                  {hoursChange.toFixed(0)}%
                </span>
              </>
            )}
            <span className="text-xs text-muted-foreground">
              vs {previousPeriodText}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-muted-foreground">
              Total Earnings
            </h3>
            <div className="bg-secondary-100 p-3 rounded-lg">
              <DollarSign className="w-5 h-5 text-secondary" />
            </div>
          </div>
          <p className="text-3xl font-bold text-foreground">
            ${totalEarnings.toFixed(2)}
          </p>
          <div className="flex items-center gap-2 mt-3">
            {earningsChange !== 0 && (
              <>
                {earningsChange > 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                )}
                <span
                  className={`text-xs font-semibold ${earningsChange > 0 ? "text-green-600" : "text-red-600"}`}
                >
                  {earningsChange > 0 ? "+" : ""}
                  {earningsChange.toFixed(0)}%
                </span>
              </>
            )}
            <span className="text-xs text-muted-foreground">
              vs {previousPeriodText}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-muted-foreground">
              Sessions
            </h3>
            <div className="bg-accent-100 p-3 rounded-lg">
              <Plus className="w-5 h-5 text-accent" />
            </div>
          </div>
          <p className="text-3xl font-bold text-foreground">{sessionsCount}</p>
          <p className="text-sm text-muted-foreground mt-1">in {periodText}</p>
        </div>
      </div>

      {/* Analytics Insights */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
          <p className="text-xs font-semibold text-blue-600 mb-2 uppercase">
            Avg Daily Hours
          </p>
          <p className="text-2xl font-bold text-blue-900">
            {avgHoursPerDay.toFixed(1)}h
          </p>
          <p className="text-xs text-blue-700 mt-1">per day worked</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
          <p className="text-xs font-semibold text-green-600 mb-2 uppercase">
            Earnings/Hour
          </p>
          <p className="text-2xl font-bold text-green-900">
            ${avgEarningsPerHour.toFixed(2)}
          </p>
          <p className="text-xs text-green-700 mt-1">average rate</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
          <p className="text-xs font-semibold text-purple-600 mb-2 uppercase">
            Days Worked
          </p>
          <p className="text-2xl font-bold text-purple-900">
            {uniqueDatesWorked}
          </p>
          <p className="text-xs text-purple-700 mt-1">in this period</p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border border-orange-200">
          <p className="text-xs font-semibold text-orange-600 mb-2 uppercase">
            Busiest {timePeriod === "monthly" ? "Day" : "Month"}
          </p>
          <p className="text-2xl font-bold text-orange-900">
            {busiestPeriod || "—"}
          </p>
          <p className="text-xs text-orange-700 mt-1">
            {maxHours > 0 ? `${maxHours.toFixed(1)}h` : "no data"}
          </p>
        </div>
      </div>

      {/* Charts */}
      {dateChartData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border border-border shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-4">
              Hours & Earnings by {timePeriod === "monthly" ? "Date" : "Month"}
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dateChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Bar
                  yAxisId="left"
                  dataKey="hours"
                  fill="#4f46e5"
                  name="Hours"
                />
                <Bar
                  yAxisId="right"
                  dataKey="earnings"
                  fill="#fbbf24"
                  name="Earnings ($)"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {filteredSessions.length > 0 && (
            <div className="bg-white rounded-xl p-6 border border-border shadow-sm">
              <h3 className="text-lg font-bold text-foreground mb-4">
                Top Earning Sessions
              </h3>
              <div className="space-y-3">
                {filteredSessions
                  .sort(
                    (a, b) =>
                      b.duration * b.hourlyRate - a.duration * a.hourlyRate,
                  )
                  .slice(0, 4)
                  .map((session, index) => {
                    const earning = session.duration * session.hourlyRate;
                    return (
                      <div
                        key={session.id}
                        className="flex items-center justify-between p-3 bg-gradient-to-r from-primary-50 to-accent-50 rounded-lg border border-primary-200"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-foreground">
                              {format(parseISO(session.date), "MMM d, yyyy")}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {session.duration.toFixed(1)}h @ $
                              {session.hourlyRate.toFixed(2)}/hr
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-primary">
                            ${earning.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quick Timer */}
      <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl p-6 border border-primary-200 shadow-sm">
        <h2 className="text-2xl font-bold text-foreground mb-4">
          Quick Time Logger
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <div className="bg-white rounded-lg p-6 border border-border text-center">
              <p className="text-sm font-semibold text-muted-foreground mb-2">
                Time Elapsed
              </p>
              <p className="text-5xl font-bold text-primary font-mono">
                {Math.floor(timerSeconds / 3600)
                  .toString()
                  .padStart(2, "0")}
                :
                {Math.floor((timerSeconds % 3600) / 60)
                  .toString()
                  .padStart(2, "0")}
                :{(timerSeconds % 60).toString().padStart(2, "0")}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                hours : minutes : seconds
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {!isTimerRunning ? (
              <>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Hourly rate ($)"
                  value={timerRate}
                  onChange={(e) => setTimerRate(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  onClick={() => {
                    if (timerRate) {
                      setIsTimerRunning(true);
                      setTimerStartTime(
                        new Date().toLocaleTimeString("en-GB", {
                          hour: "2-digit",
                          minute: "2-digit",
                        }),
                      );
                    }
                  }}
                  className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-medium transition-colors"
                >
                  Start Timer
                </button>
              </>
            ) : (
              <>
                <div className="bg-white rounded-lg p-3 border border-border text-center">
                  <p className="text-xs text-muted-foreground">Started at</p>
                  <p className="text-lg font-semibold text-foreground">
                    {timerStartTime}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsTimerRunning(false);
                    const startDate = new Date().toISOString().split("T")[0];
                    const duration = timerSeconds / 3600;
                    const [startHour, startMin] = timerStartTime!.split(":");
                    const endDate = new Date();
                    const endHour = endDate
                      .getHours()
                      .toString()
                      .padStart(2, "0");
                    const endMin = endDate
                      .getMinutes()
                      .toString()
                      .padStart(2, "0");

                    addWorkSession({
                      date: startDate,
                      startTime: `${startHour}:${startMin}`,
                      endTime: `${endHour}:${endMin}`,
                      duration: parseFloat(duration.toFixed(2)),
                      hourlyRate: parseFloat(timerRate),
                      notes: "Added via quick timer",
                    });

                    setTimerSeconds(0);
                    setTimerRate("");
                    setTimerStartTime(null);
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium transition-colors"
                >
                  Save & Stop
                </button>
              </>
            )}
            {timerSeconds > 0 && isTimerRunning && (
              <button
                onClick={() => {
                  setIsTimerRunning(false);
                  setTimerSeconds(0);
                  setTimerRate("");
                  setTimerStartTime(null);
                }}
                className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg font-medium transition-colors"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Add Session Form */}
      <div className="bg-white rounded-xl p-6 border border-border shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">
            Add Work Session
          </h2>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="p-2 hover:bg-border rounded-lg transition-colors text-primary"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {showAddForm && (
          <div className="bg-primary-50 p-6 rounded-lg border border-primary-200 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Date
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Hourly Rate ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.hourlyRate}
                  onChange={(e) =>
                    setFormData({ ...formData, hourlyRate: e.target.value })
                  }
                  placeholder="Enter hourly rate"
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Start Time
                </label>
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) =>
                    setFormData({ ...formData, startTime: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  End Time
                </label>
                <input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) =>
                    setFormData({ ...formData, endTime: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  placeholder="Add notes about this session (optional)"
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  rows={3}
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button
                onClick={handleAddSession}
                className="flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors font-medium"
              >
                Add Session
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="flex-1 bg-border px-4 py-2 rounded-lg hover:bg-muted transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Work Sessions Table */}
      <div className="bg-white rounded-xl p-6 border border-border shadow-sm">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <h2 className="text-2xl font-bold text-foreground">
            {periodText} Sessions
          </h2>
          <div className="flex gap-3 flex-wrap">
            <div className="relative flex-1 min-w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by date, time, or notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            {uniqueRates.length > 0 && (
              <select
                value={filterRate}
                onChange={(e) => setFilterRate(e.target.value)}
                className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white text-foreground"
              >
                <option value="all">All Rates</option>
                {uniqueRates.map((rate) => (
                  <option key={rate} value={rate.toString()}>
                    ${rate.toFixed(2)}/hr
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 text-sm font-semibold text-muted-foreground">
                  Date
                </th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-muted-foreground">
                  Day
                </th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-muted-foreground">
                  Time
                </th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-muted-foreground">
                  Duration
                </th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-muted-foreground">
                  Rate
                </th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-muted-foreground">
                  Earnings
                </th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-muted-foreground">
                  Notes
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-muted-foreground">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {searchFilteredSessions.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    {filteredSessions.length === 0
                      ? `No work sessions in ${periodText}. Add one to get started!`
                      : "No sessions match your search filters. Try adjusting your criteria."}
                  </td>
                </tr>
              ) : (
                searchFilteredSessions.map((session) => (
                  <tr
                    key={session.id}
                    className="border-b border-border hover:bg-primary-50 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm text-foreground">
                      {format(parseISO(session.date), "MMM d, yyyy")}
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground font-medium">
                      {format(parseISO(session.date), "EEEE")}
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground">
                      {session.startTime} - {session.endTime}
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground font-medium">
                      {session.duration.toFixed(2)}h
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground">
                      ${session.hourlyRate.toFixed(2)}/hr
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-primary">
                      ${(session.duration * session.hourlyRate).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {session.notes
                        ? session.notes.substring(0, 30) + "..."
                        : "-"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => deleteWorkSession(session.id)}
                        className="p-1.5 hover:bg-red-100 rounded transition-colors text-red-600 inline-block"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Excel Import/Export */}
      <div className="bg-white rounded-xl p-6 border border-border shadow-sm">
        <h2 className="text-2xl font-bold text-foreground mb-6">
          Data Management
        </h2>
        <div className="flex gap-4 flex-col sm:flex-row">
          <button
            onClick={() => exportToExcel().catch(err => console.error(err))}
            className="flex-1 bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-600 transition-colors font-medium"
          >
            Export to Excel
          </button>
          <label className="flex-1 bg-secondary text-foreground px-6 py-3 rounded-lg hover:bg-secondary-600 transition-colors font-medium text-center cursor-pointer">
            Import from Excel
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
