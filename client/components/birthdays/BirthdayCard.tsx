import { Birthday } from "@/contexts/DataContext";
import { Edit2, Trash2 } from "lucide-react";
import { useMemo } from "react";

interface BirthdayCardProps {
  birthday: Birthday;
  onEdit: (birthday: Birthday) => void;
  onDelete: () => void;
}

export default function BirthdayCard({
  birthday,
  onEdit,
  onDelete,
}: BirthdayCardProps) {
  const dateInfo = useMemo(() => {
    const today = new Date();

    // Parse the date string to avoid timezone issues
    const [year, month, day] = birthday.date.split("-").map(Number);
    const birthYear = year;

    // Calculate age
    let age = today.getFullYear() - birthYear;
    const currentMonth = today.getMonth() + 1;
    const currentDay = today.getDate();

    if (currentMonth < month || (currentMonth === month && currentDay < day)) {
      age--;
    }

    // Calculate days until next birthday
    let nextBdayYear = today.getFullYear();
    if (currentMonth > month || (currentMonth === month && currentDay >= day)) {
      nextBdayYear = today.getFullYear() + 1;
    }

    const nextBday = new Date(nextBdayYear, month - 1, day);
    const timeDiff = nextBday.getTime() - today.getTime();
    const daysUntil = Math.ceil(timeDiff / (1000 * 3600 * 24));

    // Format date using the stored month and day
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const monthName = monthNames[month - 1];

    return {
      displayDate: `${monthName} ${day}`,
      age,
      daysUntil,
      isSoon: daysUntil <= 7 && daysUntil >= 0,
    };
  }, [birthday.date]);

  return (
    <div className="bg-gradient-to-br from-pink-50 to-purple-50 border-2 border-pink-200 rounded-lg p-3 sm:p-4 hover:shadow-lg transition-all duration-300 group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm sm:text-base font-bold text-foreground truncate mb-1">
            🎂 {birthday.name}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {dateInfo.displayDate}
          </p>
        </div>

        {dateInfo.isSoon && (
          <div className="ml-2 px-2 py-1 bg-orange-100 text-orange-600 text-xs font-semibold rounded whitespace-nowrap animate-pulse">
            Soon!
          </div>
        )}
      </div>

      <div className="flex gap-2 sm:gap-3 items-center text-xs sm:text-sm mb-3">
        <div className="px-2 sm:px-3 py-1 bg-blue-100 text-blue-600 rounded font-medium">
          Age: {dateInfo.age}
        </div>
        <div className="px-2 sm:px-3 py-1 bg-purple-100 text-purple-600 rounded font-medium">
          In {dateInfo.daysUntil} days
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onEdit(birthday)}
          className="flex-1 flex items-center justify-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 bg-blue-100 text-blue-600 hover:bg-blue-200 rounded transition-colors font-medium text-xs sm:text-sm"
        >
          <Edit2 className="w-3 sm:w-4 h-3 sm:h-4" />
          <span className="hidden sm:inline">Edit</span>
        </button>
        <button
          onClick={() => {
            if (
              confirm(
                `Are you sure you want to delete ${birthday.name}'s birthday?`
              )
            ) {
              onDelete();
            }
          }}
          className="flex-1 flex items-center justify-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded transition-colors font-medium text-xs sm:text-sm"
        >
          <Trash2 className="w-3 sm:w-4 h-3 sm:h-4" />
          <span className="hidden sm:inline">Delete</span>
        </button>
      </div>
    </div>
  );
}
