import { useData, Reminder } from "@/contexts/DataContext";
import { useState, useMemo } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
} from "date-fns";
import { Plus, Trash2, CheckCircle2, Circle, X } from "lucide-react";
import BirthdaysPage from "@/components/birthdays/BirthdaysPage";

export default function Calendar() {
  const { reminders, addReminder, updateReminder, deleteReminder } = useData();
  const [activeTab, setActiveTab] = useState<"calendar" | "birthdays">("calendar");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    type: "reminder" as "reminder" | "birthday" | "event",
    time: "",
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getRemindersForDate = (date: Date): Reminder[] => {
    const dateStr = format(date, "yyyy-MM-dd");
    return reminders.filter((r) => r.date === dateStr);
  };

  const handleAddReminder = () => {
    if (formData.title.trim() && selectedDate) {
      const dateStr = format(selectedDate, "yyyy-MM-dd");
      addReminder({
        title: formData.title,
        date: dateStr,
        type: formData.type,
        time: formData.time || undefined,
        completed: false,
      });
      setFormData({ title: "", type: "reminder", time: "" });
      setShowModal(false);
    }
  };

  const handlePreviousMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1),
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1),
    );
  };

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const selectedDateReminders = selectedDate
    ? getRemindersForDate(selectedDate)
    : [];

  const typeColors = {
    reminder: {
      bg: "bg-primary-100",
      text: "text-primary",
      label: "bg-primary-200 text-primary",
    },
    birthday: {
      bg: "bg-pink-100",
      text: "text-pink-600",
      label: "bg-pink-200 text-pink-600",
    },
    event: {
      bg: "bg-accent-100",
      text: "text-accent",
      label: "bg-accent-200 text-accent",
    },
  };

  return (
    <div className="space-y-4 sm:space-y-6 md:space-y-8">
      <div className="animate-fade-in bg-gradient-to-r from-primary-50 via-accent-50 to-primary-50 rounded-2xl p-4 sm:p-6 md:p-8 border border-primary-200 shadow-lg hover:shadow-xl transition-shadow duration-300">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
          Calendar
        </h1>
        <p className="text-sm sm:text-base md:text-lg text-muted-foreground">
          Manage your reminders, birthdays, and events
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="animate-fade-in-up flex gap-2 sm:gap-4 border-b border-border">
        <button
          onClick={() => setActiveTab("calendar")}
          className={`px-3 sm:px-6 py-2 sm:py-3 font-semibold text-sm sm:text-base transition-all border-b-2 ${
            activeTab === "calendar"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          📅 Calendar
        </button>
        <button
          onClick={() => setActiveTab("birthdays")}
          className={`px-3 sm:px-6 py-2 sm:py-3 font-semibold text-sm sm:text-base transition-all border-b-2 ${
            activeTab === "birthdays"
              ? "border-pink-500 text-pink-600"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          🎂 Birthdays
        </button>
      </div>

      {/* Calendar Tab Content */}
      {activeTab === "calendar" && (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
        {/* Calendar */}
        <div className="animate-fade-in-up lg:col-span-2 bg-white rounded-xl p-4 sm:p-5 md:p-6 border border-border shadow-md hover:shadow-lg transition-shadow duration-300">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">
              {format(currentDate, "MMMM yyyy")}
            </h2>
            <div className="flex gap-1 sm:gap-2 w-full sm:w-auto">
              <button
                onClick={handlePreviousMonth}
                className="flex-1 sm:flex-initial text-xs sm:text-sm px-2 sm:px-4 py-2 hover:bg-gradient-to-r hover:from-primary-100 hover:to-accent-100 hover:scale-105 rounded-lg transition-all duration-200 font-medium"
              >
                ← Previous
              </button>
              <button
                onClick={handleNextMonth}
                className="flex-1 sm:flex-initial text-xs sm:text-sm px-2 sm:px-4 py-2 hover:bg-gradient-to-r hover:from-primary-100 hover:to-accent-100 hover:scale-105 rounded-lg transition-all duration-200 font-medium"
              >
                Next →
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-3 sm:mb-4">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center font-semibold text-muted-foreground text-xs sm:text-sm py-2 bg-gradient-to-b from-primary-50 to-transparent rounded-t-lg"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
            {days.map((day, index) => {
              const isCurrentMonth = isSameMonth(day, currentDate);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const dayReminders = getRemindersForDate(day);

              return (
                <button
                  key={index}
                  onClick={() => {
                    setSelectedDate(day);
                    if (!showModal) setShowModal(false);
                  }}
                  className={`animate-fade-in min-h-16 sm:min-h-20 md:min-h-24 p-1.5 sm:p-2 rounded-lg border-2 transition-all hover:scale-105 ${
                    isSelected
                      ? "border-primary bg-gradient-to-br from-primary-50 to-primary-100 shadow-md"
                      : "border-border hover:border-primary hover:bg-primary-50"
                  } ${!isCurrentMonth ? "opacity-30 bg-muted" : "bg-white"}`}
                  style={{ animationDelay: `${index * 0.02}s` }}
                >
                  <p
                    className={`text-xs sm:text-sm font-semibold mb-0.5 sm:mb-1 ${
                      isCurrentMonth
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    {format(day, "d")}
                  </p>
                  <div className="space-y-0.5 hidden sm:block">
                    {dayReminders.slice(0, 2).map((reminder) => (
                      <div
                        key={reminder.id}
                        className={`text-xs px-1 sm:px-1.5 py-0.5 rounded truncate transition-all duration-200 ${
                          typeColors[reminder.type].label
                        } ${reminder.completed ? "opacity-50 line-through" : ""}`}
                      >
                        {reminder.title}
                      </div>
                    ))}
                    {dayReminders.length > 2 && (
                      <p className="text-xs text-muted-foreground px-1 sm:px-1.5 font-medium">
                        +{dayReminders.length - 2} more
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Details */}
        <div className="animate-fade-in-up bg-white rounded-xl p-4 sm:p-5 md:p-6 border border-border shadow-md h-fit sticky top-20 hover:shadow-lg transition-shadow duration-300">
          {selectedDate ? (
            <>
              <div className="mb-4 sm:mb-6">
                <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-1 sm:mb-2">
                  {format(selectedDate, "EEEE")}
                </h3>
                <p className="text-sm sm:text-lg text-muted-foreground">
                  {format(selectedDate, "MMMM d, yyyy")}
                </p>
              </div>

              <button
                onClick={() => setShowModal(true)}
                className="w-full bg-gradient-to-r from-primary to-accent text-white px-4 py-2 sm:py-3 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold flex items-center justify-center gap-2 mb-4 sm:mb-6 text-sm sm:text-base"
              >
                <Plus className="w-4 sm:w-5 h-4 sm:h-5" />
                Add Reminder
              </button>

              {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
                  <div className="animate-bounce-in bg-white rounded-2xl p-4 sm:p-6 w-full max-w-md shadow-xl">
                    <div className="flex items-center justify-between mb-4 sm:mb-6">
                      <h4 className="text-lg sm:text-xl font-bold text-foreground">
                        Add Reminder - {format(selectedDate, "MMM d")}
                      </h4>
                      <button
                        onClick={() => {
                          setShowModal(false);
                          setFormData({
                            title: "",
                            type: "reminder",
                            time: "",
                          });
                        }}
                        className="p-1 hover:bg-red-100 rounded-lg transition-colors text-red-600"
                      >
                        <X className="w-4 sm:w-5 h-4 sm:h-5" />
                      </button>
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-foreground mb-1.5 sm:mb-2">
                          Title
                        </label>
                        <input
                          type="text"
                          value={formData.title}
                          onChange={(e) =>
                            setFormData({ ...formData, title: e.target.value })
                          }
                          placeholder="Enter reminder title"
                          className="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                          autoFocus
                        />
                      </div>

                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-foreground mb-1.5 sm:mb-2">
                          Type
                        </label>
                        <select
                          value={formData.type}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              type: e.target.value as any,
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                        >
                          <option value="reminder">Reminder</option>
                          <option value="birthday">Birthday</option>
                          <option value="event">Event</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-foreground mb-1.5 sm:mb-2">
                          Time (Optional)
                        </label>
                        <input
                          type="time"
                          value={formData.time}
                          onChange={(e) =>
                            setFormData({ ...formData, time: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                        />
                      </div>

                      <div className="flex gap-2 pt-3 sm:pt-4">
                        <button
                          onClick={handleAddReminder}
                          className="flex-1 bg-gradient-to-r from-primary to-accent text-white px-4 py-2 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium text-sm"
                        >
                          Add
                        </button>
                        <button
                          onClick={() => {
                            setShowModal(false);
                            setFormData({
                              title: "",
                              type: "reminder",
                              time: "",
                            });
                          }}
                          className="flex-1 bg-white border border-primary-200 px-4 py-2 rounded-lg hover:bg-primary-50 transition-colors duration-200 font-medium text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="border-t border-border pt-4 sm:pt-6">
                <h4 className="font-semibold text-sm sm:text-base text-foreground mb-2 sm:mb-3">
                  Reminders ({selectedDateReminders.length})
                </h4>
                <div className="space-y-1.5 sm:space-y-2 max-h-96 overflow-y-auto">
                  {selectedDateReminders.length === 0 ? (
                    <p className="text-center text-muted-foreground text-sm py-4">
                      No reminders yet
                    </p>
                  ) : (
                    selectedDateReminders.map((reminder, index) => (
                      <div
                        key={reminder.id}
                        className={`animate-fade-in-up p-2 sm:p-3 rounded-lg border hover:shadow-md transition-all duration-300 group ${typeColors[reminder.type].bg} border-current`}
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <div className="flex items-start gap-2">
                          <button
                            onClick={() =>
                              updateReminder(reminder.id, {
                                completed: !reminder.completed,
                              })
                            }
                            className={`flex-shrink-0 mt-0.5 ${typeColors[reminder.type].text} hover:scale-125 transition-transform duration-200`}
                          >
                            {reminder.completed ? (
                              <CheckCircle2 className="w-4 sm:w-5 h-4 sm:h-5 animate-bounce-in" />
                            ) : (
                              <Circle className="w-4 sm:w-5 h-4 sm:h-5" />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-xs sm:text-sm font-medium ${
                                reminder.completed
                                  ? "line-through text-muted-foreground"
                                  : "text-foreground"
                              }`}
                            >
                              {reminder.title}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {reminder.time && `${reminder.time} • `}
                              <span className="capitalize">
                                {reminder.type}
                              </span>
                            </p>
                          </div>
                          <button
                            onClick={() => deleteReminder(reminder.id)}
                            className="flex-shrink-0 p-1 sm:p-1.5 hover:bg-red-100 rounded transition-all duration-200 text-red-600 opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="w-3 sm:w-4 h-3 sm:h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                Select a date to view and manage reminders
              </p>
            </div>
          )}
        </div>
      </div>
      )}

      {/* Birthdays Tab Content */}
      {activeTab === "birthdays" && <BirthdaysPage />}
    </div>
  );
}
