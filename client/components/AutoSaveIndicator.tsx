import { useData } from "@/contexts/DataContext";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";

export default function AutoSaveIndicator() {
  const { lastSaveTime } = useData();
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    setShowSaved(true);
    const timer = setTimeout(() => {
      setShowSaved(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, [lastSaveTime]);

  if (!showSaved) {
    return null;
  }

  return (
    <div className="animate-fade-in fixed bottom-4 right-4 flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg">
      <Check className="w-4 h-4" />
      <span className="text-sm font-medium">Auto-saved</span>
    </div>
  );
}
