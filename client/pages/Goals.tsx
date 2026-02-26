import { useData, Goal } from "@/contexts/DataContext";
import { useState } from "react";
import { Plus, Trash2, CheckCircle2, Circle, TrendingUp, Target, AlertCircle } from "lucide-react";
import { format, parseISO } from "date-fns";

export default function Goals() {
  const {
    goals,
    addGoal,
    updateGoal,
    deleteGoal,
    getActiveGoals,
  } = useData();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    targetValue: 10,
    unit: "tasks",
    category: "productivity" as Goal["category"],
    targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  });

  const activeGoals = getActiveGoals();
  const completedGoals = goals.filter((g) => g.completed);

  const handleAddGoal = () => {
    if (formData.title.trim()) {
      if (editingId) {
        updateGoal(editingId, {
          ...formData,
          targetValue: Number(formData.targetValue),
        });
        setEditingId(null);
      } else {
        addGoal({
          ...formData,
          targetValue: Number(formData.targetValue),
          currentValue: 0,
        });
      }
      setFormData({
        title: "",
        description: "",
        targetValue: 10,
        unit: "tasks",
        category: "productivity",
        targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      });
      setShowForm(false);
    }
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingId(goal.id);
    setFormData({
      title: goal.title,
      description: goal.description || "",
      targetValue: goal.targetValue,
      unit: goal.unit,
      category: goal.category,
      targetDate: goal.targetDate,
    });
    setShowForm(true);
  };

  const categoryColors = {
    productivity: { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-600", badge: "bg-blue-100 text-blue-700" },
    health: { bg: "bg-green-50", border: "border-green-200", text: "text-green-600", badge: "bg-green-100 text-green-700" },
    learning: { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-600", badge: "bg-purple-100 text-purple-700" },
    financial: { bg: "bg-yellow-50", border: "border-yellow-200", text: "text-yellow-600", badge: "bg-yellow-100 text-yellow-700" },
    personal: { bg: "bg-pink-50", border: "border-pink-200", text: "text-pink-600", badge: "bg-pink-100 text-pink-700" },
  };

  const GoalCard = ({ goal, isActive = true }: { goal: Goal; isActive?: boolean }) => {
    const colors = categoryColors[goal.category];
    const daysRemaining = Math.ceil(
      (new Date(goal.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );

    return (
      <div
        className={`animate-fade-in-up ${colors.bg} rounded-xl p-6 border ${colors.border} shadow-md hover:shadow-lg transition-all duration-300 group space-y-4`}
      >
        {/* Header with Title and Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`text-lg font-bold ${colors.text} line-clamp-1`}>{goal.title}</h3>
              <span className={`text-xs font-semibold px-2 py-1 rounded whitespace-nowrap flex-shrink-0 ${colors.badge}`}>
                {goal.category.charAt(0).toUpperCase() + goal.category.slice(1)}
              </span>
            </div>
            {goal.description && (
              <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{goal.description}</p>
            )}
          </div>
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            <button
              onClick={() => handleEditGoal(goal)}
              className="p-2 hover:bg-blue-100 rounded-lg transition-colors text-blue-600"
              title="Edit goal"
            >
              ✏️
            </button>
            <button
              onClick={() => deleteGoal(goal.id)}
              className="p-2 hover:bg-red-100 rounded-lg transition-colors text-red-600"
              title="Delete goal"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar Section */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-foreground">
              {goal.currentValue} / {goal.targetValue} {goal.unit}
            </span>
            <span className={`text-sm font-bold ${colors.text}`}>{goal.progress}%</span>
          </div>
          <div className="w-full bg-white rounded-full h-3 overflow-hidden border border-current border-opacity-20">
            <div
              className={`h-3 rounded-full transition-all duration-300 ${colors.text.replace("text", "bg")}`}
              style={{ width: `${Math.min(goal.progress, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Goal Info */}
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
          <div>
            {daysRemaining > 0 ? (
              <span>{daysRemaining} days remaining</span>
            ) : daysRemaining === 0 ? (
              <span className={`${colors.text} font-semibold`}>Due today!</span>
            ) : (
              <span className="text-red-600 font-semibold">Overdue</span>
            )}
          </div>
          {goal.completed && (
            <span className="text-green-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Completed
            </span>
          )}
        </div>

        {/* Update Progress Controls */}
        {isActive && (
          <div className="pt-4 border-t border-current border-opacity-20">
            <div className="flex gap-1.5">
              <button
                onClick={() => {
                  const newValue = Math.max(0, goal.currentValue - 1);
                  updateGoal(goal.id, { currentValue: newValue });
                }}
                className="flex-1 flex items-center justify-center px-2 py-1.5 bg-white rounded-lg hover:bg-gray-100 transition-all font-medium text-xs border border-current border-opacity-20"
                title="Decrease value"
              >
                −
              </button>
              <input
                type="number"
                value={goal.currentValue}
                onChange={(e) => {
                  updateGoal(goal.id, { currentValue: Number(e.target.value) });
                }}
                className="flex-1 px-2 py-1.5 border border-current border-opacity-30 rounded-lg text-center font-medium text-xs focus:outline-none focus:ring-2 focus:ring-current focus:ring-opacity-50 bg-white"
              />
              <button
                onClick={() => {
                  const newValue = Math.min(goal.targetValue, goal.currentValue + 1);
                  updateGoal(goal.id, { currentValue: newValue });
                }}
                className="flex-1 flex items-center justify-center px-2 py-1.5 bg-white rounded-lg hover:bg-gray-100 transition-all font-medium text-xs border border-current border-opacity-20"
                title="Increase value"
              >
                +
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="animate-fade-in bg-gradient-to-r from-primary-50 via-accent-50 to-primary-50 rounded-2xl p-8 border border-primary-200 shadow-lg hover:shadow-xl transition-shadow duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
              Goals & Objectives
            </h1>
            <p className="text-lg text-muted-foreground">
              Set, track, and achieve your goals
            </p>
          </div>
          <button
            onClick={() => {
              setEditingId(null);
              setFormData({
                title: "",
                description: "",
                targetValue: 10,
                unit: "tasks",
                category: "productivity",
                targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
              });
              setShowForm(!showForm);
            }}
            className="p-3 hover:bg-gradient-to-r hover:from-primary hover:to-accent hover:text-white rounded-lg transition-all duration-200 hover:scale-110 text-primary"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Add Goal Form */}
      {showForm && (
        <div className="animate-slide-in-right bg-white rounded-xl p-6 border border-border shadow-lg">
          <h2 className="text-2xl font-bold mb-6 text-foreground">
            {editingId ? "Edit Goal" : "Create New Goal"}
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Goal Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Read 12 books"
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Description (Optional)
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Add notes about your goal..."
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Target Value
                </label>
                <input
                  type="number"
                  value={formData.targetValue}
                  onChange={(e) => setFormData({ ...formData, targetValue: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Unit
                </label>
                <input
                  type="text"
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  placeholder="e.g., books, hours, kg"
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as Goal["category"] })}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="productivity">Productivity</option>
                  <option value="health">Health</option>
                  <option value="learning">Learning</option>
                  <option value="financial">Financial</option>
                  <option value="personal">Personal</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Target Date
                </label>
                <input
                  type="date"
                  value={formData.targetDate}
                  onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <button
                onClick={handleAddGoal}
                className="flex-1 bg-gradient-to-r from-primary to-accent text-white px-4 py-3 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-semibold"
              >
                {editingId ? "Update Goal" : "Create Goal"}
              </button>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className="flex-1 bg-white border border-primary-200 px-4 py-3 rounded-lg hover:bg-primary-50 transition-colors font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Target className="w-6 h-6 text-primary" />
            Active Goals ({activeGoals.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeGoals.map((goal, index) => (
              <div key={goal.id} style={{ animationDelay: `${index * 0.1}s` }}>
                <GoalCard goal={goal} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-green-600" />
            Completed Goals ({completedGoals.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedGoals.map((goal, index) => (
              <div key={goal.id} style={{ animationDelay: `${index * 0.1}s` }}>
                <GoalCard goal={goal} isActive={false} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {goals.length === 0 && !showForm && (
        <div className="bg-white rounded-xl p-16 border border-border text-center">
          <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground text-lg mb-4">No goals yet.</p>
          <p className="text-sm text-muted-foreground mb-6">
            Set your first goal to start tracking your progress!
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-primary to-accent text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all duration-200 font-semibold"
          >
            Create Your First Goal
          </button>
        </div>
      )}
    </div>
  );
}
