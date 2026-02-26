import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import TaskFlowLogo from "@/components/TaskFlowLogo";
import { Copy, Check } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      setError("Please enter a username");
      return;
    }

    if (!password.trim()) {
      setError("Please enter a password");
      return;
    }

    // Login with the provided username and password
    login({
      id: username.toLowerCase().replace(/\s+/g, "-"),
      name: username,
      email: `${username.toLowerCase().replace(/\s+/g, ".")}@taskflow.app`,
      picture: `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=4f46e5&color=fff`,
    });

    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-background to-secondary-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-accent-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="animate-fade-in-up bg-white rounded-2xl shadow-2xl p-6 md:p-8 backdrop-blur-sm border border-white border-opacity-20 hover:shadow-3xl transition-shadow duration-500">
          <div className="text-center mb-5">
            <div className="animate-bounce-in inline-flex items-center justify-center mb-2">
              <TaskFlowLogo
                size={48}
                className="hover:scale-110 transition-transform duration-300 drop-shadow-lg"
              />
            </div>
            <h1
              className="animate-fade-in-up text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-1"
              style={{ animationDelay: "0.1s" }}
            >
              TaskFlow
            </h1>
            <p
              className="animate-fade-in-up text-muted-foreground text-sm"
              style={{ animationDelay: "0.2s" }}
            >
              Organize your reminders, calendar, and work hours
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div
              className="animate-fade-in-up"
              style={{ animationDelay: "0.3s" }}
            >
              <label
                htmlFor="username"
                className="block text-xs font-medium text-foreground mb-1"
              >
                Enter your name
              </label>
              <div className="relative">
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError("");
                  }}
                  placeholder="John Doe"
                  className="w-full px-3 py-2 pr-10 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary-200 transition-all duration-300 text-sm text-foreground placeholder-muted-foreground"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => handleCopy(username, "username")}
                  disabled={!username}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Copy username"
                >
                  {copiedField === "username" ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>

            <div
              className="animate-fade-in-up"
              style={{ animationDelay: "0.35s" }}
            >
              <label
                htmlFor="password"
                className="block text-xs font-medium text-foreground mb-1"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter your password"
                  className="w-full px-3 py-2 pr-10 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary-200 transition-all duration-300 text-sm text-foreground placeholder-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => handleCopy(password, "password")}
                  disabled={!password}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Copy password"
                >
                  {copiedField === "password" ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
              </div>
              {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
            </div>

            <button
              type="submit"
              className="animate-fade-in-up w-full px-4 py-2 bg-gradient-to-r from-primary to-accent text-white rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold text-sm"
              style={{ animationDelay: "0.4s" }}
            >
              Get Started
            </button>
          </form>

          <div
            className="animate-fade-in-up mt-4 pt-4 border-t border-border"
            style={{ animationDelay: "0.5s" }}
          >
            <p className="text-center text-xs text-muted-foreground">
              Your data is stored locally on your device and in your Excel files
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
