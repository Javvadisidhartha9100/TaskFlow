import { Outlet, useNavigate } from "react-router-dom";
import {
  Calendar,
  Home,
  Clock,
  Menu,
  X,
  FileText,
  Target,
  BarChart3,
  LogOut,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import AutoSaveIndicator from "@/components/AutoSaveIndicator";
import TaskFlowLogo from "@/components/TaskFlowLogo";

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { icon: Home, label: "Home", path: "/" },
    { icon: Calendar, label: "Calendar", path: "/calendar" },
    { icon: FileText, label: "Notes", path: "/notes" },
    { icon: Clock, label: "Work Hours", path: "/work-hours" },
    { icon: Target, label: "Goals", path: "/goals" },
    { icon: BarChart3, label: "Analytics", path: "/analytics" },
  ];

  const NavLink = ({ icon: Icon, label, path }: (typeof navItems)[0]) => (
    <button
      onClick={() => {
        navigate(path);
        setIsSidebarOpen(false);
      }}
      className="flex items-center gap-3 px-4 py-3 rounded-lg text-foreground hover:bg-gradient-to-r hover:from-primary-100 hover:to-accent-100 hover:text-primary hover:shadow-md hover:scale-105 transition-all duration-200 w-full text-left font-medium group"
    >
      <Icon className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform duration-200" />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-40 shadow-sm hover:shadow-md transition-shadow duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <TaskFlowLogo
                size={40}
                className="hover:scale-110 transition-all duration-200 cursor-pointer drop-shadow-md"
              />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent hidden sm:block">
                TaskFlow
              </h1>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              {user && (
                <div className="flex items-center gap-3 px-3 py-2 bg-gradient-to-r from-secondary-50 to-accent-50 rounded-lg border border-secondary-100 hover:border-secondary-200 transition-all duration-200 hover:shadow-md">
                  {user.picture && (
                    <img
                      src={user.picture}
                      alt={user.name}
                      className="w-8 h-8 rounded-full ring-2 ring-primary ring-offset-2 hover:ring-accent transition-all duration-200"
                    />
                  )}
                  <span className="text-sm font-medium text-foreground hidden sm:inline">
                    {user.name}
                  </span>
                </div>
              )}
              <button
                onClick={handleLogout}
                className="p-2 hover:bg-red-100 rounded-lg transition-all duration-200 hover:scale-110 flex items-center gap-2 text-sm font-medium text-foreground group"
              >
                <LogOut className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
                <span className="hidden sm:inline">Logout</span>
              </button>
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="md:hidden p-2 hover:bg-border rounded-lg transition-all duration-200 hover:scale-110"
              >
                {isSidebarOpen ? (
                  <X className="w-5 h-5 rotate-0 transition-transform duration-300" />
                ) : (
                  <Menu className="w-5 h-5 transition-transform duration-300" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex gap-0 md:gap-6 max-w-7xl mx-auto">
        {/* Sidebar Navigation */}
        <aside
          className={`${
            isSidebarOpen ? "block animate-slide-in-right" : "hidden"
          } md:block md:animate-fade-in w-full md:w-64 bg-white border-r border-border md:sticky md:top-16 md:h-[calc(100vh-4rem)] p-4 space-y-2 shadow-lg md:shadow-none transition-all duration-300`}
        >
          <nav className="space-y-2">
            {navItems.map((item, index) => (
              <div
                key={item.path}
                style={{ animationDelay: `${index * 0.05}s` }}
                className="animate-fade-in-up"
              >
                <NavLink {...item} />
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 w-full md:w-auto animate-fade-in">
          <Outlet />
        </main>
      </div>
      <AutoSaveIndicator />
    </div>
  );
}
