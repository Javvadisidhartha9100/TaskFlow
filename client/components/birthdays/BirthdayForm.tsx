import { useState, useEffect } from "react";
import { useData, Birthday } from "@/contexts/DataContext";
import { X } from "lucide-react";

interface BirthdayFormProps {
  birthday?: Birthday | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function BirthdayForm({
  birthday,
  onSuccess,
  onCancel,
}: BirthdayFormProps) {
  const { addBirthday, updateBirthday } = useData();
  const [formData, setFormData] = useState({
    name: "",
    date: "",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (birthday) {
      setFormData({
        name: birthday.name,
        date: birthday.date,
      });
    }
  }, [birthday]);

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.date) {
      newErrors.date = "Date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    if (birthday) {
      updateBirthday(birthday.id, {
        name: formData.name.trim(),
        date: formData.date,
      });
    } else {
      addBirthday({
        name: formData.name.trim(),
        date: formData.date,
      });
    }

    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h3 className="text-lg sm:text-xl font-bold text-foreground">
          {birthday ? "Edit Birthday" : "Add Birthday"}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="p-1 hover:bg-red-100 rounded-lg transition-colors text-red-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Name Field */}
      <div>
        <label className="block text-xs sm:text-sm font-medium text-foreground mb-1.5 sm:mb-2">
          Person's Name *
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => {
            setFormData({ ...formData, name: e.target.value });
            if (errors.name) {
              setErrors({ ...errors, name: "" });
            }
          }}
          placeholder="Enter name"
          className={`w-full px-3 sm:px-4 py-2 sm:py-3 text-sm border rounded-lg focus:outline-none focus:ring-2 bg-white transition-all ${
            errors.name
              ? "border-red-500 focus:ring-red-500"
              : "border-border focus:ring-pink-500"
          }`}
        />
        {errors.name && (
          <p className="text-xs sm:text-sm text-red-600 mt-1">
            {errors.name}
          </p>
        )}
      </div>

      {/* Date Field */}
      <div>
        <label className="block text-xs sm:text-sm font-medium text-foreground mb-1.5 sm:mb-2">
          Birth Date *
        </label>
        <input
          type="date"
          value={formData.date}
          onChange={(e) => {
            setFormData({ ...formData, date: e.target.value });
            if (errors.date) {
              setErrors({ ...errors, date: "" });
            }
          }}
          className={`w-full px-3 sm:px-4 py-2 sm:py-3 text-sm border rounded-lg focus:outline-none focus:ring-2 bg-white transition-all ${
            errors.date
              ? "border-red-500 focus:ring-red-500"
              : "border-border focus:ring-pink-500"
          }`}
        />
        {errors.date && (
          <p className="text-xs sm:text-sm text-red-600 mt-1">
            {errors.date}
          </p>
        )}
      </div>

      {/* Info Text */}
      <div className="bg-pink-50 border border-pink-200 rounded-lg p-3 text-xs sm:text-sm text-pink-700">
        <p className="font-medium mb-1">💡 Tip:</p>
        <p>
          A reminder will be automatically created for this birthday each year
          on the same date.
        </p>
      </div>

      {/* Buttons */}
      <div className="flex gap-2 pt-3 sm:pt-4">
        <button
          type="submit"
          className="flex-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white px-4 py-2 sm:py-3 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium text-sm"
        >
          {birthday ? "Update Birthday" : "Add Birthday"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-white border border-pink-200 px-4 py-2 sm:py-3 rounded-lg hover:bg-pink-50 transition-colors duration-200 font-medium text-sm"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
