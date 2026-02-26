import { useState, useMemo, useRef } from "react";
import { useData, Birthday } from "@/contexts/DataContext";
import { Plus, Search, Download, Upload } from "lucide-react";
import BirthdayForm from "./BirthdayForm";
import BirthdayCard from "./BirthdayCard";

export default function BirthdaysPage() {
  const { birthdays, deleteBirthday, addBirthday } = useData();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingBirthday, setEditingBirthday] = useState<Birthday | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Filter and organize birthdays
  const filteredBirthdays = useMemo(() => {
    let filtered = birthdays;

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter((b) =>
        b.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by month
    if (selectedMonth !== null) {
      filtered = filtered.filter((b) => b.month === selectedMonth);
    }

    return filtered;
  }, [birthdays, searchQuery, selectedMonth]);

  // Group by month
  const groupedByMonth = useMemo(() => {
    const groups: { [key: number]: Birthday[] } = {};

    filteredBirthdays.forEach((birthday) => {
      if (!groups[birthday.month]) {
        groups[birthday.month] = [];
      }
      groups[birthday.month].push(birthday);
    });

    // Sort by day within each month
    Object.keys(groups).forEach((month) => {
      groups[parseInt(month)].sort((a, b) => a.day - b.day);
    });

    return groups;
  }, [filteredBirthdays]);

  const handleEdit = (birthday: Birthday) => {
    setEditingBirthday(birthday);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingBirthday(null);
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(birthdays, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `birthdays-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (Array.isArray(data)) {
          data.forEach((birthday) => {
            if (birthday.name && birthday.date) {
              addBirthday({
                name: birthday.name,
                date: birthday.date,
              });
            }
          });
        }
      } catch (error) {
        console.error("Failed to import birthdays:", error);
        alert("Failed to import birthdays. Please check the file format.");
      }
    };
    reader.readAsText(file);

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 md:space-y-8">
      {/* Header */}
      <div className="animate-fade-in bg-gradient-to-r from-pink-50 via-purple-50 to-pink-50 rounded-2xl p-4 sm:p-6 md:p-8 border border-pink-200 shadow-lg hover:shadow-xl transition-shadow duration-300 relative">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex gap-1.5 sm:gap-2">
          <button
            onClick={handleExport}
            title="Export birthdays"
            className="p-1.5 sm:p-2 bg-white hover:bg-pink-100 rounded-lg transition-colors text-pink-600 border border-pink-200 shadow-sm"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Import birthdays"
            className="p-1.5 sm:p-2 bg-white hover:bg-pink-100 rounded-lg transition-colors text-pink-600 border border-pink-200 shadow-sm"
          >
            <Upload className="w-4 h-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
            aria-label="Import birthdays"
          />
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-2">
          🎂 Birthdays
        </h1>
        <p className="text-sm sm:text-base md:text-lg text-muted-foreground">
          Track and celebrate your loved ones' birthdays
        </p>
      </div>

      {/* Controls */}
      <div className="animate-fade-in-up grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search birthdays..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 sm:py-3 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white"
          />
        </div>

        <button
          onClick={() => {
            setEditingBirthday(null);
            setShowForm(true);
          }}
          className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-4 py-2 sm:py-3 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold flex items-center justify-center gap-2 text-sm sm:text-base"
        >
          <Plus className="w-4 sm:w-5 h-4 sm:h-5" />
          Add Birthday
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="animate-bounce-in bg-white rounded-2xl p-4 sm:p-6 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
            <BirthdayForm
              birthday={editingBirthday}
              onSuccess={handleCloseForm}
              onCancel={handleCloseForm}
            />
          </div>
        </div>
      )}

      {/* Month Filter */}
      <div className="animate-fade-in-up overflow-x-auto">
        <div className="flex gap-2 pb-2">
          <button
            onClick={() => setSelectedMonth(null)}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full font-medium text-sm transition-all whitespace-nowrap ${
              selectedMonth === null
                ? "bg-pink-500 text-white shadow-lg"
                : "bg-pink-100 text-pink-600 hover:bg-pink-200"
            }`}
          >
            All Months
          </button>
          {monthNames.map((month, index) => {
            const monthNum = index + 1;
            const count = groupedByMonth[monthNum]?.length || 0;
            return (
              <button
                key={monthNum}
                onClick={() =>
                  setSelectedMonth(
                    selectedMonth === monthNum ? null : monthNum
                  )
                }
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full font-medium text-sm transition-all whitespace-nowrap ${
                  selectedMonth === monthNum
                    ? "bg-pink-500 text-white shadow-lg"
                    : "bg-pink-100 text-pink-600 hover:bg-pink-200"
                }`}
              >
                {month.slice(0, 3)} {count > 0 && `(${count})`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Birthdays List */}
      {Object.keys(groupedByMonth).length === 0 ? (
        <div className="animate-fade-in-up bg-white rounded-xl p-8 sm:p-12 border border-border shadow-md text-center">
          <p className="text-muted-foreground mb-4">
            {searchQuery ? "No birthdays found matching your search" : "No birthdays yet"}
          </p>
          <button
            onClick={() => {
              setEditingBirthday(null);
              setShowForm(true);
            }}
            className="inline-flex items-center gap-2 bg-pink-500 text-white px-4 py-2 rounded-lg hover:bg-pink-600 transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Your First Birthday
          </button>
        </div>
      ) : (
        <div className="space-y-6 sm:space-y-8">
          {Object.entries(groupedByMonth)
            .sort(([monthA], [monthB]) => parseInt(monthA) - parseInt(monthB))
            .map(([month, monthBirthdays]) => (
              <div key={month} className="animate-fade-in-up">
                <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 sm:mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-gradient-to-r from-pink-100 to-purple-100 rounded-full flex items-center justify-center text-sm">
                    {monthBirthdays.length}
                  </span>
                  {monthNames[parseInt(month) - 1]}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {monthBirthdays.map((birthday, index) => (
                    <div
                      key={birthday.id}
                      className="animate-fade-in-up"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <BirthdayCard
                        birthday={birthday}
                        onEdit={handleEdit}
                        onDelete={() => deleteBirthday(birthday.id)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
