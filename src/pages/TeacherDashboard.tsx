
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  LayoutDashboard,
  Upload,
  FileText,
  Settings,
  LogOut,
  Menu,
  Bell,
  Search,
  GraduationCap,
  Download,
  Trash2,
  FileUp,
  MoreVertical,
  CheckCircle2,
  Loader2,
  User,
  Lock,
  Mail,
  Shield
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { questionsApi, Question, TeacherStats } from "@/services/questions";

const TeacherDashboard = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"dashboard" | "uploads" | "settings">("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [showUploadView, setShowUploadView] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    courseCode: "",
    year: new Date().getFullYear().toString(),
    semester: "1st" as "1st" | "2nd",
  });

  // Settings Form State
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [uploadedQuestions, setUploadedQuestions] = useState<Question[]>([]);
  const [stats, setStats] = useState<TeacherStats>({ totalUploads: 0, totalDownloads: 0, pendingReview: 0 });
  const [loading, setLoading] = useState(true);

  // Filtering for "My Uploads" page
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch Stats and Uploads on Load
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [uploadsData, statsData] = await Promise.all([
        questionsApi.getTeacherUploads().catch(() => []),
        questionsApi.getTeacherStats().catch(() => ({ totalUploads: 0, totalDownloads: 0, pendingReview: 0 }))
      ]);
      setUploadedQuestions(Array.isArray(uploadsData) ? uploadsData : []);
      setStats(statsData);
    } catch (error) {
      console.error("Failed to load teacher data", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleUpload = async (files: FileList) => {
    if (!files || !files[0]) return;
    if (!formData.courseCode) {
      toast({ title: "Validation Error", description: "Please enter a course code", variant: "destructive" });
      return;
    }

    setUploading(true);

    try {
      const file = files[0];
      const data = new FormData();
      data.append('file', file);
      data.append('course', formData.courseCode);
      data.append('year', formData.year);
      data.append('semester', formData.semester);

      await questionsApi.upload(data);

      toast({ title: "Success", description: "Question uploaded successfully" });
      setShowUploadView(false);
      fetchData();
      setActiveTab("uploads"); // Go to uploads to see it
    } catch (error: any) {
      console.error("Upload failed", error);
      toast({
        title: "Upload Failed",
        description: error.response?.data?.error || "Could not upload file",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this question?")) return;
    try {
      await questionsApi.delete(id);
      toast({ title: "Deleted", description: "Question removed successfully" });
      fetchData();
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete question", variant: "destructive" });
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUpload(e.dataTransfer.files);
    }
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({ title: "Error", description: "New passwords do not match", variant: "destructive" });
      return;
    }
    // Mock API call for now since specific endpoint might differ or use AuthContext
    toast({ title: "Success", description: "Password updated successfully (Mock)" });
    setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
  };

  const NavItem = ({ icon: Icon, label, value }: { icon: any, label: string, value: string }) => (
    <button
      onClick={() => {
        setActiveTab(value as any);
        setIsSidebarOpen(false);
        setShowUploadView(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === value
        ? "bg-nacos-primary-800 text-white shadow-lg shadow-nacos-primary-900/20 font-medium"
        : "text-nacos-primary-200 hover:bg-nacos-primary-800/50 hover:text-white"
        }`}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </button>
  );

  const filteredUploads = uploadedQuestions.filter(q =>
    (q.title?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
    (q.course_code?.toLowerCase() || "").includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-72 bg-nacos-primary-900 text-white p-6 flex flex-col justify-between transition-transform duration-300 ease-in-out shadow-2xl lg:shadow-none
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        <div>
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20">
              <GraduationCap className="w-6 h-6 text-nacos-secondary-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">NACOS Pastquestions</h1>
              <p className="text-xs text-nacos-primary-300">Teacher Portal</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="px-4 text-xs font-semibold text-nacos-primary-400 uppercase tracking-wider mb-2">Management</p>
            <NavItem icon={LayoutDashboard} label="Dashboard" value="dashboard" />
            <NavItem icon={FileText} label="My Uploads" value="uploads" />
            <NavItem icon={Settings} label="Settings" value="settings" />
          </div>

          <div className="mt-8 px-4">
            <Button
              onClick={() => setShowUploadView(true)}
              className="w-full bg-nacos-secondary-500 hover:bg-nacos-secondary-600 text-nacos-primary-900 font-semibold"
            >
              <Upload className="w-4 h-4 mr-2" /> Upload New
            </Button>
          </div>
        </div>

        <div>
          <div className="p-4 bg-nacos-primary-800/50 rounded-2xl border border-nacos-primary-700 mb-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                {user?.email?.charAt(0).toUpperCase() || 'T'}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium truncate text-white">{user?.user_metadata?.name || 'Teacher'}</p>
                <p className="text-xs text-nacos-primary-300 truncate">{user?.email}</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 text-nacos-secondary-400 hover:text-nacos-secondary-300 hover:bg-nacos-primary-800/50 rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">

        {/* Top Header */}
        <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-6 lg:px-10 shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-xl font-bold text-gray-800 hidden sm:block">
              {showUploadView ? "Upload Material" : activeTab === 'dashboard' ? 'Overview' : activeTab === 'uploads' ? 'Manage Uploads' : 'Settings'}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-400 hover:text-nacos-primary-600 hover:bg-nacos-primary-50 rounded-full transition-all">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-10 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">

          {showUploadView ? (
            // --- UPLOAD VIEW ---
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Upload New Question</h2>
                <Button variant="outline" onClick={() => setShowUploadView(false)}>Cancel</Button>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Course Code <span className="text-red-500">*</span></label>
                    <Input
                      placeholder="e.g. CSC301"
                      value={formData.courseCode}
                      onChange={(e) => setFormData({ ...formData, courseCode: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Year</label>
                    <Input
                      placeholder="2024"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Semester</label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={formData.semester}
                      onChange={(e) => setFormData({ ...formData, semester: e.target.value as "1st" | "2nd" })}
                    >
                      <option value="1st">1st Semester</option>
                      <option value="2nd">2nd Semester</option>
                    </select>
                  </div>
                </div>

                <div
                  className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${dragActive ? "border-nacos-secondary-500 bg-nacos-secondary-50/50" : "border-gray-200 hover:border-nacos-primary-300 hover:bg-gray-50"
                    }`}
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                >
                  <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileUp className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Drag & Drop file here</h3>
                  <p className="text-gray-500 mb-6 max-w-sm mx-auto">Supported formats: PDF, DOCX.</p>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-gray-200"></span>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white px-2 text-gray-500">Or manually</span>
                    </div>
                  </div>

                  <div className="mt-6">
                    <input
                      id="file-upload"
                      type="file"
                      className="hidden"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => e.target.files && handleUpload(e.target.files)}
                      disabled={uploading}
                    />
                    <Button
                      onClick={() => document.getElementById("file-upload")?.click()}
                      disabled={uploading}
                      className="bg-nacos-primary-600 hover:bg-nacos-primary-700"
                    >
                      {uploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Browse Files"}
                      {uploading ? "Uploading..." : ""}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'dashboard' ? (
            // --- DASHBOARD VIEW ---
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Total Uploads</p>
                    <h3 className="text-2xl font-bold text-gray-900">{stats.totalUploads || uploadedQuestions.length}</h3>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                    <Download className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Total Downloads</p>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {stats.totalDownloads || 0}
                    </h3>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                  <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Pending Review</p>
                    <h3 className="text-2xl font-bold text-gray-900">{stats.pendingReview || 0}</h3>
                  </div>
                </div>
              </div>

              {/* Recent 5 Uploads Preview */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="text-lg font-bold text-gray-900">Recent Uploads</h3>
                  <Button variant="ghost" onClick={() => setActiveTab("uploads")} className="text-sm text-nacos-primary-600 hover:text-nacos-primary-700">View All</Button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50/50 text-gray-500 text-xs uppercase font-semibold">
                      <tr>
                        <th className="px-6 py-4">Title / Course</th>
                        <th className="px-6 py-4">Year</th>
                        <th className="px-6 py-4">Stats</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {uploadedQuestions.slice(0, 5).map((q) => (
                        <tr key={q.id || q._id} className="hover:bg-gray-50/80 transition-colors">
                          <td className="px-6 py-4">
                            <span className="font-medium text-gray-900">{q.course || q.course_code || "Untitled"}</span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">{q.year}</td>
                          <td className="px-6 py-4">
                            <div className="flex gap-3 text-xs text-gray-400">
                              <span className="flex items-center gap-1"><Download className="w-3 h-3" /> {q.downloads || 0}</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {uploadedQuestions.length === 0 && (
                        <tr><td colSpan={3} className="text-center py-6 text-gray-500 text-sm">No recent uploads found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : activeTab === 'uploads' ? (
            // --- MY UPLOADS VIEW ---
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">My Uploads</h2>
                  <p className="text-gray-500">Manage all your contributed questions</p>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search uploads..."
                    className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-nacos-primary-100 outline-none transition-all w-64"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50/50 text-gray-500 text-xs uppercase font-semibold">
                      <tr>
                        <th className="px-6 py-4">Title / Course</th>
                        <th className="px-6 py-4">Year</th>
                        <th className="px-6 py-4">Stats</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredUploads.length > 0 ? filteredUploads.map((q) => (
                        <tr key={q.id || q._id} className="hover:bg-gray-50/80 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center shrink-0">
                                <FileText className="w-4 h-4" />
                              </div>
                              <div className="flex flex-col">
                                <span className="font-medium text-gray-900">{q.course || q.course_code || q.title || "Untitled"}</span>
                                <span className="text-xs text-gray-500">{q.title}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">{q.year} ({q.semester})</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <div className="flex items-center gap-1"><Download className="w-4 h-4 text-emerald-500" /> {q.downloads || 0}</div>
                              <div className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-blue-500" /> {q.views || 0}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                                onClick={() => handleDelete(q.id || q._id || "")}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-gray-500">
                            <FileUp className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                            <p>{loading ? "Loading uploads..." : "No files matched your search."}</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            // --- SETTINGS VIEW ---
            <div className="max-w-4xl mx-auto space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Account Settings</h2>
                <p className="text-gray-500">Manage your profile and security preferences.</p>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <User className="w-5 h-5 text-nacos-primary-500" /> Profile Information
                  </h3>
                </div>
                <div className="p-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Full Name</label>
                      <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-600">
                        <User className="w-4 h-4 text-gray-400" />
                        {user?.user_metadata?.name || "Not set"}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Email Address</label>
                      <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-600">
                        <Mail className="w-4 h-4 text-gray-400" />
                        {user?.email}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-nacos-primary-500" /> Security
                  </h3>
                </div>
                <div className="p-8">
                  <form onSubmit={handlePasswordChange} className="max-w-md space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">New Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          type="password"
                          className="pl-9"
                          placeholder="Enter new password"
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Confirm Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          type="password"
                          className="pl-9"
                          placeholder="Confirm new password"
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                        />
                      </div>
                    </div>
                    <Button type="submit" className="bg-nacos-primary-600 hover:bg-nacos-primary-700">
                      Update Password
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default TeacherDashboard;
