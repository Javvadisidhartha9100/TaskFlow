import { useData, Note } from "@/contexts/DataContext";
import { useState } from "react";
import {
  Plus,
  Trash2,
  Edit2,
  Lock,
  Unlock,
  X,
  Save,
  Search,
  Download,
  Copy,
  Check,
  Eye,
  EyeOff,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { Document, Packer, Paragraph, HeadingLevel } from "docx";

export default function Notes() {
  const { notes, addNote, updateNote, deleteNote, verifyNotePassword } =
    useData();
  const [showAddForm, setShowAddForm] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creatingLoginDetails, setCreatingLoginDetails] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [unlockedNotes, setUnlockedNotes] = useState<Set<string>>(new Set());
  const [showPasswordModal, setShowPasswordModal] = useState<string | null>(
    null,
  );
  const [passwordInput, setPasswordInput] = useState("");
  const [showSetPasswordModal, setShowSetPasswordModal] = useState<
    string | null
  >(null);
  const [setProtectionPassword, setSetProtectionPassword] = useState("");
  const [setProtectionConfirmPassword, setSetProtectionConfirmPassword] =
    useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [loginFormData, setLoginFormData] = useState({
    service: "",
    link: "",
    username: "",
    password: "",
    protectionPassword: "",
    confirmProtectionPassword: "",
  });
  const [loginProtectionEnabled, setLoginProtectionEnabled] = useState(false);
  const [editingLoginDetailsId, setEditingLoginDetailsId] = useState<
    string | null
  >(null);
  const [passwordVisibility, setPasswordVisibility] = useState({
    servicePassword: false,
    loginPassword: false,
    protectionPassword: false,
    confirmProtectionPassword: false,
  });

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    isProtected: false,
    password: "",
    confirmPassword: "",
    color: "bg-yellow-50",
  });

  const noteColors = [
    { value: "bg-yellow-50", label: "Yellow", border: "border-yellow-200" },
    { value: "bg-blue-50", label: "Blue", border: "border-blue-200" },
    { value: "bg-pink-50", label: "Pink", border: "border-pink-200" },
    { value: "bg-green-50", label: "Green", border: "border-green-200" },
    { value: "bg-purple-50", label: "Purple", border: "border-purple-200" },
    { value: "bg-orange-50", label: "Orange", border: "border-orange-200" },
  ];

  const getRandomColor = (): string => {
    const colors = [
      "bg-yellow-50",
      "bg-blue-50",
      "bg-pink-50",
      "bg-green-50",
      "bg-purple-50",
      "bg-orange-50",
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const isLoginDetailsNote = (note: Note): boolean => {
    return (
      note.title.startsWith("Login - ") && note.content.includes("Service:")
    );
  };

  const parseLoginDetails = (content: string) => {
    const lines = content.split("\n");
    let service = "";
    let link = "";
    let username = "";
    let password = "";

    lines.forEach((line) => {
      if (line.startsWith("Service: ")) {
        service = line.replace("Service: ", "").trim();
      } else if (line.startsWith("Link: ")) {
        link = line.replace("Link: ", "").trim();
      } else if (line.startsWith("Username: ")) {
        username = line.replace("Username: ", "").trim();
      } else if (line.startsWith("Password: ")) {
        password = line.replace("Password: ", "").trim();
      }
    });

    return { service, link, username, password };
  };

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleCreateLoginDetails = () => {
    if (
      !loginFormData.service.trim() ||
      !loginFormData.username.trim() ||
      !loginFormData.password.trim()
    ) {
      alert("Please enter service name, username, and password");
      return;
    }

    if (loginProtectionEnabled) {
      if (!loginFormData.protectionPassword.trim()) {
        alert("Please enter a protection password");
        return;
      }
      if (
        loginFormData.protectionPassword !==
        loginFormData.confirmProtectionPassword
      ) {
        alert("Protection passwords don't match");
        return;
      }
      if (loginFormData.protectionPassword.length < 4) {
        alert("Protection password must be at least 4 characters");
        return;
      }
    }

    const loginDetailsContent = `Service: ${loginFormData.service}${loginFormData.link ? `\nLink: ${loginFormData.link}` : ""}\nUsername: ${loginFormData.username}\nPassword: ${loginFormData.password}`;

    addNote({
      title: `Login - ${loginFormData.service}`,
      content: loginDetailsContent,
      isProtected: loginProtectionEnabled,
      passwordHash: loginProtectionEnabled
        ? loginFormData.protectionPassword
        : undefined,
      color: getRandomColor(),
    });

    setLoginFormData({
      service: "",
      link: "",
      username: "",
      password: "",
      protectionPassword: "",
      confirmProtectionPassword: "",
    });
    setLoginProtectionEnabled(false);
    setPasswordVisibility({
      servicePassword: false,
      loginPassword: false,
      protectionPassword: false,
      confirmProtectionPassword: false,
    });
    setCreatingLoginDetails(false);
    setShowCreateModal(false);
  };

  const handleUpdateLoginDetails = (noteId: string) => {
    if (
      !loginFormData.service.trim() ||
      !loginFormData.username.trim() ||
      !loginFormData.password.trim()
    ) {
      alert("Please enter service name, username, and password");
      return;
    }

    const note = notes.find((n) => n.id === noteId);
    if (!note) return;

    if (loginProtectionEnabled) {
      if (!loginFormData.protectionPassword.trim()) {
        alert("Please enter a protection password");
        return;
      }
      if (
        loginFormData.protectionPassword !==
        loginFormData.confirmProtectionPassword
      ) {
        alert("Protection passwords don't match");
        return;
      }
      if (loginFormData.protectionPassword.length < 4) {
        alert("Protection password must be at least 4 characters");
        return;
      }
    }

    const loginDetailsContent = `Service: ${loginFormData.service}${loginFormData.link ? `\nLink: ${loginFormData.link}` : ""}\nUsername: ${loginFormData.username}\nPassword: ${loginFormData.password}`;

    updateNote(noteId, {
      title: `Login - ${loginFormData.service}`,
      content: loginDetailsContent,
      isProtected: loginProtectionEnabled,
      passwordHash: loginProtectionEnabled
        ? loginFormData.protectionPassword
        : loginProtectionEnabled
          ? note.passwordHash
          : undefined,
      color: note.color,
    });

    setLoginFormData({
      service: "",
      link: "",
      username: "",
      password: "",
      protectionPassword: "",
      confirmProtectionPassword: "",
    });
    setLoginProtectionEnabled(false);
    setPasswordVisibility({
      servicePassword: false,
      loginPassword: false,
      protectionPassword: false,
      confirmProtectionPassword: false,
    });
    setEditingLoginDetailsId(null);
  };

  const resetForm = () => {
    setFormData({
      title: "",
      content: "",
      isProtected: false,
      password: "",
      confirmPassword: "",
      color: "bg-yellow-50",
    });
    setShowAddForm(false);
    setEditingId(null);
  };

  const handleAddNote = () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      alert("Please enter both title and content");
      return;
    }

    if (formData.isProtected) {
      if (!formData.password) {
        alert("Please enter a password");
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        alert("Passwords don't match");
        return;
      }
      if (formData.password.length < 4) {
        alert("Password must be at least 4 characters");
        return;
      }
    }

    addNote({
      title: formData.title,
      content: formData.content,
      isProtected: formData.isProtected,
      passwordHash: formData.isProtected ? formData.password : undefined,
      color: getRandomColor(),
    });

    resetForm();
  };

  const handleUpdateNote = (noteId: string) => {
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;

    if (!formData.title.trim() || !formData.content.trim()) {
      alert("Please enter both title and content");
      return;
    }

    if (formData.isProtected && formData.password) {
      if (formData.password !== formData.confirmPassword) {
        alert("Passwords don't match");
        return;
      }
      if (formData.password.length < 4) {
        alert("Password must be at least 4 characters");
        return;
      }
    }

    updateNote(noteId, {
      title: formData.title,
      content: formData.content,
      isProtected: formData.isProtected,
      passwordHash:
        formData.isProtected && formData.password
          ? formData.password
          : formData.isProtected
            ? note.passwordHash
            : undefined,
      color: formData.color,
    });

    resetForm();
  };

  const handleEditClick = (note: Note) => {
    if (note.isProtected && !unlockedNotes.has(note.id)) {
      setShowPasswordModal(note.id);
      return;
    }

    // Check if it's a login details note
    if (isLoginDetailsNote(note)) {
      const { service, link, username, password } = parseLoginDetails(
        note.content,
      );
      setLoginFormData({
        service,
        link,
        username,
        password,
        protectionPassword: "",
        confirmProtectionPassword: "",
      });
      setEditingLoginDetailsId(note.id);
      return;
    }

    setEditingId(note.id);
    setFormData({
      title: note.title,
      content: note.content,
      isProtected: note.isProtected,
      password: "",
      confirmPassword: "",
      color: note.color || "bg-yellow-50",
    });
    setShowAddForm(true);
  };

  const handleUnlockNote = (noteId: string) => {
    const note = notes.find((n) => n.id === noteId);
    if (!note || !note.isProtected) return;

    if (verifyNotePassword(noteId, passwordInput)) {
      setUnlockedNotes((prev) => new Set(prev).add(noteId));
      setShowPasswordModal(null);
      setPasswordInput("");
    } else {
      alert("Incorrect password");
      setPasswordInput("");
    }
  };

  const handleSetProtection = (noteId: string) => {
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;

    if (!setProtectionPassword.trim()) {
      alert("Please enter a password");
      return;
    }

    if (setProtectionPassword !== setProtectionConfirmPassword) {
      alert("Passwords don't match");
      return;
    }

    if (setProtectionPassword.length < 4) {
      alert("Password must be at least 4 characters");
      return;
    }

    updateNote(noteId, {
      isProtected: true,
      passwordHash: setProtectionPassword,
    });

    setShowSetPasswordModal(null);
    setSetProtectionPassword("");
    setSetProtectionConfirmPassword("");
  };

  const handleLockIconClick = (note: Note) => {
    if (note.isProtected && !unlockedNotes.has(note.id)) {
      // Already locked, ask for password to unlock
      setShowPasswordModal(note.id);
    } else if (note.isProtected && unlockedNotes.has(note.id)) {
      // Currently unlocked, ask for password to lock it again
      setUnlockedNotes((prev) => {
        const newSet = new Set(prev);
        newSet.delete(note.id);
        return newSet;
      });
    } else {
      // Not protected, ask to set password
      setShowSetPasswordModal(note.id);
    }
  };

  const canViewNote = (note: Note): boolean => {
    if (!note.isProtected) return true;
    return unlockedNotes.has(note.id);
  };

  const getColorBorder = (color: string): string => {
    const colorMap: { [key: string]: string } = {
      "bg-yellow-50": "border-yellow-300",
      "bg-blue-50": "border-blue-300",
      "bg-pink-50": "border-pink-300",
      "bg-green-50": "border-green-300",
      "bg-purple-50": "border-purple-300",
      "bg-orange-50": "border-orange-300",
    };
    return colorMap[color] || "border-yellow-300";
  };

  // Filter notes based on search term and sort by newest first
  const filteredNotes = notes
    .filter((note) =>
      note.title.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

  // Download notes as Word document
  const handleDownloadAsWord = async () => {
    if (filteredNotes.length === 0) {
      alert("No notes to download");
      return;
    }

    const paragraphs: Paragraph[] = [];

    // Add title
    paragraphs.push(
      new Paragraph({
        text: "TaskFlow - Notes Export",
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 400 },
      }),
    );

    // Add export date
    paragraphs.push(
      new Paragraph({
        text: `Exported on: ${format(new Date(), "MMM d, yyyy HH:mm")}`,
        spacing: { after: 600 },
      }),
    );

    // Add each note
    filteredNotes.forEach((note, index) => {
      // Note title
      paragraphs.push(
        new Paragraph({
          text: note.title,
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
        }),
      );

      // Note metadata
      paragraphs.push(
        new Paragraph({
          text: `Created: ${format(parseISO(note.createdAt), "MMM d, yyyy HH:mm")} | Updated: ${format(parseISO(note.updatedAt), "MMM d, yyyy HH:mm")}`,
          spacing: { after: 200 },
        }),
      );

      // Note content
      paragraphs.push(
        new Paragraph({
          text: note.content,
          spacing: { after: 400 },
        }),
      );

      // Add separator between notes (except for the last one)
      if (index < filteredNotes.length - 1) {
        paragraphs.push(
          new Paragraph({
            text: "─".repeat(80),
            spacing: { after: 400 },
          }),
        );
      }
    });

    // Create and download document
    const doc = new Document({
      sections: [
        {
          children: paragraphs,
        },
      ],
    });

    try {
      const blob = await Packer.toBlob(doc);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `TaskFlow-Notes-${format(new Date(), "yyyy-MM-dd-HHmm")}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading notes:", error);
      alert("Failed to download notes");
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-primary-50 to-accent-50 rounded-2xl p-8 border border-primary-200">
        <h1 className="text-4xl font-bold text-foreground mb-2">Notes</h1>
        <p className="text-lg text-muted-foreground">
          Create and manage your notes with optional password protection
        </p>
      </div>

      {/* Create Options Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-xl">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Create New Item
            </h2>
            <p className="text-muted-foreground mb-6">
              Choose what you want to create:
            </p>

            <div className="space-y-3">
              <button
                onClick={() => {
                  setCreatingLoginDetails(false);
                  setShowAddForm(true);
                  setShowCreateModal(false);
                }}
                className="w-full p-4 border-2 border-primary text-foreground rounded-lg hover:bg-primary-50 transition-colors text-left"
              >
                <div className="font-semibold text-foreground">📝 Note</div>
                <div className="text-sm text-muted-foreground">
                  Create a regular note with optional password protection
                </div>
              </button>

              <button
                onClick={() => {
                  setCreatingLoginDetails(true);
                  setShowCreateModal(false);
                }}
                className="w-full p-4 border-2 border-accent text-foreground rounded-lg hover:bg-accent-50 transition-colors text-left"
              >
                <div className="font-semibold text-foreground">
                  🔐 Login Details
                </div>
                <div className="text-sm text-muted-foreground">
                  Store login credentials with copy buttons
                </div>
              </button>
            </div>

            <button
              onClick={() => setShowCreateModal(false)}
              className="w-full mt-4 px-4 py-2 bg-border rounded-lg hover:bg-muted transition-colors font-medium text-foreground"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Add Note Button */}
      {!showAddForm && !creatingLoginDetails && (
        <div className="flex gap-4">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex-1 bg-primary text-white px-6 py-4 rounded-lg hover:bg-primary-600 transition-colors font-medium flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create New Note
          </button>
          {notes.length > 0 && !creatingLoginDetails && (
            <button
              onClick={handleDownloadAsWord}
              className="bg-accent text-white px-6 py-4 rounded-lg hover:bg-accent-600 transition-colors font-medium flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              Download All
            </button>
          )}
        </div>
      )}

      {/* Login Details Form */}
      {creatingLoginDetails && (
        <div className="bg-white rounded-xl p-6 border-2 border-accent shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              🔐 Store Login Details
            </h2>
            <button
              onClick={() => {
                setCreatingLoginDetails(false);
                setLoginProtectionEnabled(false);
                setLoginFormData({
                  service: "",
                  link: "",
                  username: "",
                  password: "",
                  protectionPassword: "",
                  confirmProtectionPassword: "",
                });
                setPasswordVisibility({
                  servicePassword: false,
                  loginPassword: false,
                  protectionPassword: false,
                  confirmProtectionPassword: false,
                });
              }}
              className="p-2 hover:bg-border rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Service/Website Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={loginFormData.service}
                  onChange={(e) =>
                    setLoginFormData({
                      ...loginFormData,
                      service: e.target.value,
                    })
                  }
                  placeholder="e.g., Gmail, GitHub, Netflix..."
                  className="w-full px-4 py-2 pr-12 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(loginFormData.service, "login-service")
                  }
                  disabled={!loginFormData.service}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Copy service name"
                >
                  {copiedField === "login-service" ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Service/Website Link
              </label>
              <div className="relative">
                <input
                  type="url"
                  value={loginFormData.link}
                  onChange={(e) =>
                    setLoginFormData({ ...loginFormData, link: e.target.value })
                  }
                  placeholder="e.g., https://gmail.com"
                  className="w-full px-4 py-2 pr-12 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={() => handleCopy(loginFormData.link, "login-link")}
                  disabled={!loginFormData.link}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Copy link"
                >
                  {copiedField === "login-link" ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={loginFormData.username}
                  onChange={(e) =>
                    setLoginFormData({
                      ...loginFormData,
                      username: e.target.value,
                    })
                  }
                  placeholder="Your username or email"
                  className="w-full px-4 py-2 pr-12 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(loginFormData.username, "login-username")
                  }
                  disabled={!loginFormData.username}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Copy username"
                >
                  {copiedField === "login-username" ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={passwordVisibility.loginPassword ? "text" : "password"}
                  value={loginFormData.password}
                  onChange={(e) =>
                    setLoginFormData({
                      ...loginFormData,
                      password: e.target.value,
                    })
                  }
                  placeholder="Your password"
                  className="w-full px-4 py-2 pr-24 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPasswordVisibility({
                      ...passwordVisibility,
                      loginPassword: !passwordVisibility.loginPassword,
                    })
                  }
                  disabled={!loginFormData.password}
                  className="absolute right-12 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title={
                    passwordVisibility.loginPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {passwordVisibility.loginPassword ? (
                    <EyeOff className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <Eye className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(loginFormData.password, "login-password")
                  }
                  disabled={!loginFormData.password}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Copy password"
                >
                  {copiedField === "login-password" ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>

            <p className="text-xs text-muted-foreground bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
              ⚠️ This information will be stored as a protected note. Use strong
              passwords and keep them secure.
            </p>

            <div className="space-y-3 pt-4 border-t border-border">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={loginProtectionEnabled}
                  onChange={(e) => {
                    setLoginProtectionEnabled(e.target.checked);
                    if (!e.target.checked) {
                      setLoginFormData({
                        ...loginFormData,
                        protectionPassword: "",
                        confirmProtectionPassword: "",
                      });
                      setPasswordVisibility({
                        ...passwordVisibility,
                        protectionPassword: false,
                        confirmProtectionPassword: false,
                      });
                    }
                  }}
                  className="w-4 h-4"
                />
                <span className="font-medium text-foreground flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Protect with Password
                </span>
              </label>

              {loginProtectionEnabled && (
                <div className="space-y-3 bg-accent-50 p-4 rounded-lg border border-accent-200">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Protection Password
                    </label>
                    <div className="relative">
                      <input
                        type={
                          passwordVisibility.protectionPassword
                            ? "text"
                            : "password"
                        }
                        value={loginFormData.protectionPassword}
                        onChange={(e) =>
                          setLoginFormData({
                            ...loginFormData,
                            protectionPassword: e.target.value,
                          })
                        }
                        placeholder="Enter a password to protect this login"
                        className="w-full px-3 py-2 pr-24 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPasswordVisibility({
                            ...passwordVisibility,
                            protectionPassword:
                              !passwordVisibility.protectionPassword,
                          })
                        }
                        disabled={!loginFormData.protectionPassword}
                        className="absolute right-12 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title={
                          passwordVisibility.protectionPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {passwordVisibility.protectionPassword ? (
                          <EyeOff className="w-5 h-5 text-muted-foreground" />
                        ) : (
                          <Eye className="w-5 h-5 text-muted-foreground" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            loginFormData.protectionPassword,
                            "protection-password",
                          )
                        }
                        disabled={!loginFormData.protectionPassword}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Copy password"
                      >
                        {copiedField === "protection-password" ? (
                          <Check className="w-5 h-5 text-green-600" />
                        ) : (
                          <Copy className="w-5 h-5 text-muted-foreground" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Confirm Protection Password
                    </label>
                    <div className="relative">
                      <input
                        type={
                          passwordVisibility.confirmProtectionPassword
                            ? "text"
                            : "password"
                        }
                        value={loginFormData.confirmProtectionPassword}
                        onChange={(e) =>
                          setLoginFormData({
                            ...loginFormData,
                            confirmProtectionPassword: e.target.value,
                          })
                        }
                        placeholder="Confirm password"
                        className="w-full px-3 py-2 pr-24 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPasswordVisibility({
                            ...passwordVisibility,
                            confirmProtectionPassword:
                              !passwordVisibility.confirmProtectionPassword,
                          })
                        }
                        disabled={!loginFormData.confirmProtectionPassword}
                        className="absolute right-12 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title={
                          passwordVisibility.confirmProtectionPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {passwordVisibility.confirmProtectionPassword ? (
                          <EyeOff className="w-5 h-5 text-muted-foreground" />
                        ) : (
                          <Eye className="w-5 h-5 text-muted-foreground" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            loginFormData.confirmProtectionPassword,
                            "confirm-protection-password",
                          )
                        }
                        disabled={!loginFormData.confirmProtectionPassword}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Copy password"
                      >
                        {copiedField === "confirm-protection-password" ? (
                          <Check className="w-5 h-5 text-green-600" />
                        ) : (
                          <Copy className="w-5 h-5 text-muted-foreground" />
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    ⚠️ Remember this password! You'll need it to view and edit
                    these login details.
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-4">
              <button
                onClick={handleCreateLoginDetails}
                className="flex-1 bg-accent text-white px-4 py-2 rounded-lg hover:bg-accent-600 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save Login Details
              </button>
              <button
                onClick={() => {
                  setCreatingLoginDetails(false);
                  setLoginProtectionEnabled(false);
                  setLoginFormData({
                    service: "",
                    link: "",
                    username: "",
                    password: "",
                    protectionPassword: "",
                    confirmProtectionPassword: "",
                  });
                  setPasswordVisibility({
                    servicePassword: false,
                    loginPassword: false,
                    protectionPassword: false,
                    confirmProtectionPassword: false,
                  });
                }}
                className="flex-1 bg-border px-4 py-2 rounded-lg hover:bg-muted transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Login Details Form */}
      {editingLoginDetailsId && (
        <div className="bg-white rounded-xl p-6 border-2 border-accent shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              🔐 Edit Login Details
            </h2>
            <button
              onClick={() => {
                setEditingLoginDetailsId(null);
                setLoginProtectionEnabled(false);
                setLoginFormData({
                  service: "",
                  link: "",
                  username: "",
                  password: "",
                  protectionPassword: "",
                  confirmProtectionPassword: "",
                });
                setPasswordVisibility({
                  servicePassword: false,
                  loginPassword: false,
                  protectionPassword: false,
                  confirmProtectionPassword: false,
                });
              }}
              className="p-2 hover:bg-border rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Service/Website Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={loginFormData.service}
                  onChange={(e) =>
                    setLoginFormData({
                      ...loginFormData,
                      service: e.target.value,
                    })
                  }
                  placeholder="e.g., Gmail, GitHub, Netflix..."
                  className="w-full px-4 py-2 pr-12 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(loginFormData.service, "login-service")
                  }
                  disabled={!loginFormData.service}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Copy service name"
                >
                  {copiedField === "login-service" ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Service/Website Link
              </label>
              <div className="relative">
                <input
                  type="url"
                  value={loginFormData.link}
                  onChange={(e) =>
                    setLoginFormData({ ...loginFormData, link: e.target.value })
                  }
                  placeholder="e.g., https://gmail.com"
                  className="w-full px-4 py-2 pr-12 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={() => handleCopy(loginFormData.link, "login-link")}
                  disabled={!loginFormData.link}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Copy link"
                >
                  {copiedField === "login-link" ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={loginFormData.username}
                  onChange={(e) =>
                    setLoginFormData({
                      ...loginFormData,
                      username: e.target.value,
                    })
                  }
                  placeholder="Your username or email"
                  className="w-full px-4 py-2 pr-12 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(loginFormData.username, "login-username")
                  }
                  disabled={!loginFormData.username}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Copy username"
                >
                  {copiedField === "login-username" ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={passwordVisibility.loginPassword ? "text" : "password"}
                  value={loginFormData.password}
                  onChange={(e) =>
                    setLoginFormData({
                      ...loginFormData,
                      password: e.target.value,
                    })
                  }
                  placeholder="Your password"
                  className="w-full px-4 py-2 pr-24 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPasswordVisibility({
                      ...passwordVisibility,
                      loginPassword: !passwordVisibility.loginPassword,
                    })
                  }
                  disabled={!loginFormData.password}
                  className="absolute right-12 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title={
                    passwordVisibility.loginPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {passwordVisibility.loginPassword ? (
                    <EyeOff className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <Eye className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(loginFormData.password, "login-password")
                  }
                  disabled={!loginFormData.password}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Copy password"
                >
                  {copiedField === "login-password" ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>

            <p className="text-xs text-muted-foreground bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
              ⚠️ This information will be stored as a protected note. Use strong
              passwords and keep them secure.
            </p>

            <div className="space-y-3 pt-4 border-t border-border">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={loginProtectionEnabled}
                  onChange={(e) => {
                    setLoginProtectionEnabled(e.target.checked);
                    if (!e.target.checked) {
                      setLoginFormData({
                        ...loginFormData,
                        protectionPassword: "",
                        confirmProtectionPassword: "",
                      });
                      setPasswordVisibility({
                        ...passwordVisibility,
                        protectionPassword: false,
                        confirmProtectionPassword: false,
                      });
                    }
                  }}
                  className="w-4 h-4"
                />
                <span className="font-medium text-foreground flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Protect with Password
                </span>
              </label>

              {loginProtectionEnabled && (
                <div className="space-y-3 bg-accent-50 p-4 rounded-lg border border-accent-200">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Protection Password
                    </label>
                    <div className="relative">
                      <input
                        type={
                          passwordVisibility.protectionPassword
                            ? "text"
                            : "password"
                        }
                        value={loginFormData.protectionPassword}
                        onChange={(e) =>
                          setLoginFormData({
                            ...loginFormData,
                            protectionPassword: e.target.value,
                          })
                        }
                        placeholder="Enter a password to protect this login"
                        className="w-full px-3 py-2 pr-24 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPasswordVisibility({
                            ...passwordVisibility,
                            protectionPassword:
                              !passwordVisibility.protectionPassword,
                          })
                        }
                        disabled={!loginFormData.protectionPassword}
                        className="absolute right-12 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title={
                          passwordVisibility.protectionPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {passwordVisibility.protectionPassword ? (
                          <EyeOff className="w-5 h-5 text-muted-foreground" />
                        ) : (
                          <Eye className="w-5 h-5 text-muted-foreground" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            loginFormData.protectionPassword,
                            "protection-password",
                          )
                        }
                        disabled={!loginFormData.protectionPassword}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Copy password"
                      >
                        {copiedField === "protection-password" ? (
                          <Check className="w-5 h-5 text-green-600" />
                        ) : (
                          <Copy className="w-5 h-5 text-muted-foreground" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Confirm Protection Password
                    </label>
                    <div className="relative">
                      <input
                        type={
                          passwordVisibility.confirmProtectionPassword
                            ? "text"
                            : "password"
                        }
                        value={loginFormData.confirmProtectionPassword}
                        onChange={(e) =>
                          setLoginFormData({
                            ...loginFormData,
                            confirmProtectionPassword: e.target.value,
                          })
                        }
                        placeholder="Confirm password"
                        className="w-full px-3 py-2 pr-24 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPasswordVisibility({
                            ...passwordVisibility,
                            confirmProtectionPassword:
                              !passwordVisibility.confirmProtectionPassword,
                          })
                        }
                        disabled={!loginFormData.confirmProtectionPassword}
                        className="absolute right-12 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title={
                          passwordVisibility.confirmProtectionPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {passwordVisibility.confirmProtectionPassword ? (
                          <EyeOff className="w-5 h-5 text-muted-foreground" />
                        ) : (
                          <Eye className="w-5 h-5 text-muted-foreground" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            loginFormData.confirmProtectionPassword,
                            "confirm-protection-password",
                          )
                        }
                        disabled={!loginFormData.confirmProtectionPassword}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Copy password"
                      >
                        {copiedField === "confirm-protection-password" ? (
                          <Check className="w-5 h-5 text-green-600" />
                        ) : (
                          <Copy className="w-5 h-5 text-muted-foreground" />
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    ⚠️ Remember this password! You'll need it to view and edit
                    these login details.
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-4">
              <button
                onClick={() => handleUpdateLoginDetails(editingLoginDetailsId)}
                className="flex-1 bg-accent text-white px-4 py-2 rounded-lg hover:bg-accent-600 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                Update Login Details
              </button>
              <button
                onClick={() => {
                  setEditingLoginDetailsId(null);
                  setLoginProtectionEnabled(false);
                  setLoginFormData({
                    service: "",
                    link: "",
                    username: "",
                    password: "",
                    protectionPassword: "",
                    confirmProtectionPassword: "",
                  });
                  setPasswordVisibility({
                    servicePassword: false,
                    loginPassword: false,
                    protectionPassword: false,
                    confirmProtectionPassword: false,
                  });
                }}
                className="flex-1 bg-border px-4 py-2 rounded-lg hover:bg-muted transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl p-6 border-2 border-primary shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-foreground">
              {editingId ? "Edit Note" : "Create New Note"}
            </h2>
            <button
              onClick={resetForm}
              className="p-2 hover:bg-border rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Note title..."
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Content
              </label>
              <textarea
                value={formData.content}
                onChange={(e) =>
                  setFormData({ ...formData, content: e.target.value })
                }
                placeholder="Write your note here..."
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary h-40 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Color
              </label>
              <div className="flex gap-2 flex-wrap">
                {noteColors.map((color) => (
                  <button
                    key={color.value}
                    onClick={() =>
                      setFormData({ ...formData, color: color.value })
                    }
                    className={`w-12 h-12 ${color.value} border-2 rounded-lg transition-all ${
                      formData.color === color.value
                        ? `border-foreground ${color.border}`
                        : "border-gray-300"
                    }`}
                    title={color.label}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-border">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isProtected}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      isProtected: e.target.checked,
                      password: "",
                      confirmPassword: "",
                    })
                  }
                  className="w-4 h-4"
                />
                <span className="font-medium text-foreground flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Protect with Password
                </span>
              </label>

              {formData.isProtected && (
                <div className="space-y-3 bg-primary-50 p-4 rounded-lg border border-primary-200">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Password
                    </label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      placeholder="Enter password (min 4 chars)"
                      className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          confirmPassword: e.target.value,
                        })
                      }
                      placeholder="Confirm password"
                      className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    ⚠️ Remember your password! There's no recovery if you forget
                    it.
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-4">
              <button
                onClick={() =>
                  editingId ? handleUpdateNote(editingId) : handleAddNote()
                }
                className="flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                {editingId ? "Update Note" : "Create Note"}
              </button>
              <button
                onClick={resetForm}
                className="flex-1 bg-border px-4 py-2 rounded-lg hover:bg-muted transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Unlock Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Lock className="w-5 h-5" />
                Password Protected
              </h3>
              <button
                onClick={() => {
                  setShowPasswordModal(null);
                  setPasswordInput("");
                }}
                className="p-1 hover:bg-border rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-muted-foreground mb-4">
              This note is password protected. Enter the password to view and
              edit it.
            </p>

            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              onKeyPress={(e) =>
                e.key === "Enter" && handleUnlockNote(showPasswordModal)
              }
              placeholder="Enter password"
              className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary mb-4"
              autoFocus
            />

            <div className="flex gap-2">
              <button
                onClick={() => handleUnlockNote(showPasswordModal)}
                className="flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors font-medium"
              >
                Unlock
              </button>
              <button
                onClick={() => {
                  setShowPasswordModal(null);
                  setPasswordInput("");
                }}
                className="flex-1 bg-border px-4 py-2 rounded-lg hover:bg-muted transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Set Protection Password Modal */}
      {showSetPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Lock className="w-5 h-5" />
                Protect This Note
              </h3>
              <button
                onClick={() => {
                  setShowSetPasswordModal(null);
                  setSetProtectionPassword("");
                  setSetProtectionConfirmPassword("");
                }}
                className="p-1 hover:bg-border rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-muted-foreground mb-4">
              Set a password to protect this note. You'll need this password to
              view and edit it later.
            </p>

            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={setProtectionPassword}
                  onChange={(e) => setSetProtectionPassword(e.target.value)}
                  placeholder="Enter password (min 4 chars)"
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={setProtectionConfirmPassword}
                  onChange={(e) =>
                    setSetProtectionConfirmPassword(e.target.value)
                  }
                  onKeyPress={(e) =>
                    e.key === "Enter" &&
                    handleSetProtection(showSetPasswordModal)
                  }
                  placeholder="Confirm password"
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <p className="text-xs text-yellow-700 bg-yellow-50 border border-yellow-200 p-2 rounded mb-4">
              ⚠️ Remember your password! There's no recovery if you forget it.
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => handleSetProtection(showSetPasswordModal)}
                className="flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors font-medium"
              >
                Protect
              </button>
              <button
                onClick={() => {
                  setShowSetPasswordModal(null);
                  setSetProtectionPassword("");
                  setSetProtectionConfirmPassword("");
                }}
                className="flex-1 bg-border px-4 py-2 rounded-lg hover:bg-muted transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notes Grid */}
      <div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold text-foreground">
            Your Notes ({filteredNotes.length})
          </h2>
          {notes.length > 0 && (
            <div className="w-full sm:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search notes by title..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-80 pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          )}
        </div>

        {filteredNotes.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-border">
            <Plus className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">
              {searchTerm
                ? "No notes match your search. Try a different keyword!"
                : "No notes yet. Create your first note!"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNotes.map((note) => (
              <div
                key={note.id}
                className={`${note.color || "bg-yellow-50"} border-2 ${getColorBorder(
                  note.color || "bg-yellow-50",
                )} rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow relative`}
              >
                {/* Top Right Actions */}
                <div className="absolute top-3 right-3 flex items-center gap-1">
                  {/* Lock Icon - Clickable */}
                  <button
                    onClick={() => handleLockIconClick(note)}
                    className="p-1 hover:bg-black/10 rounded transition-colors"
                    title={
                      note.isProtected
                        ? unlockedNotes.has(note.id)
                          ? "Lock note"
                          : "Unlock note"
                        : "Protect note"
                    }
                  >
                    {note.isProtected ? (
                      unlockedNotes.has(note.id) ? (
                        <Unlock className="w-4 h-4 text-green-600" />
                      ) : (
                        <Lock className="w-4 h-4 text-red-600" />
                      )
                    ) : (
                      <Lock className="w-4 h-4 text-gray-400" />
                    )}
                  </button>

                  {/* Edit Button */}
                  {canViewNote(note) && (
                    <button
                      onClick={() => handleEditClick(note)}
                      className="p-1.5 hover:bg-black/10 rounded transition-colors text-primary"
                      title="Edit note"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}

                  {/* Delete Button - Only visible when note is unlocked */}
                  {canViewNote(note) && (
                    <button
                      onClick={() => {
                        if (
                          confirm("Are you sure you want to delete this note?")
                        ) {
                          deleteNote(note.id);
                          setUnlockedNotes((prev) => {
                            const newSet = new Set(prev);
                            newSet.delete(note.id);
                            return newSet;
                          });
                        }
                      }}
                      className="p-1.5 hover:bg-red-200 rounded transition-colors text-red-600"
                      title="Delete note"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {!canViewNote(note) ? (
                  <div className="space-y-4 text-center py-8">
                    <Lock className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Password protected
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Click the lock icon to unlock
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground pr-8 break-words">
                        {note.title}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(parseISO(note.updatedAt), "MMM d, yyyy HH:mm")}
                      </p>
                    </div>

                    <div className="text-foreground text-sm space-y-1 line-clamp-4 overflow-hidden">
                      {note.content.split("\n").map((line, index) => (
                        <div key={index} className="truncate">
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
