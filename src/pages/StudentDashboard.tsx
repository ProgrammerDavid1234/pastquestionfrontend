
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CourseCard from "@/components/CourseCard";
import {
  Search,
  LayoutDashboard,
  BookOpen,
  Clock,
  Bookmark,
  LogOut,
  Bell,
  Menu,
  X,
  UserCircle,
  GraduationCap,
  Loader2
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { questionsApi, Question } from "@/services/questions";
import { API_BASE_URL } from "@/api/config";

const StudentDashboard = () => {
  const { user, signOut } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [semesterFilter, setSemesterFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<"dashboard" | "recent" | "bookmarks">("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  // Initial fetch and Tab switching logic
  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        let data: any = [];
        if (activeTab === 'bookmarks') {
          try {
            data = await questionsApi.getBookmarks();
          } catch (err) {
            console.warn("Bookmarks functionality might not be fully working yet", err);
            data = [];
          }
        } else if (searchTerm) {
          data = await questionsApi.search(searchTerm);
        } else {
          // Default to recent for dashboard and recent tab as "Recommended" fallback
          data = await questionsApi.getRecent();
        }

        console.log("Fetched questions data:", JSON.stringify(data, null, 2));

        // Handle case where API returns wrapped object (e.g. { data: [...] })
        if (data && !Array.isArray(data) && data.data && Array.isArray(data.data)) {
          setQuestions(data.data);
        } else if (Array.isArray(data)) {
          setQuestions(data);
        } else {
          console.error("Unexpected data format:", data);
          setQuestions([]);
        }
      } catch (error) {
        console.error("Failed to fetch questions:", error);
        toast({
          title: "Error fetching data",
          description: "Could not load questions. Please check your connection.",
          variant: "destructive"
        });
        setQuestions([]);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(() => {
      fetchQuestions();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [activeTab, searchTerm]);

  // Client-side filtering
  const questionsList = Array.isArray(questions) ? questions : [];
  const filteredQuestions = questionsList.filter((question) => {
    const matchesYear = yearFilter === "all" || question.year.toString() === yearFilter;
    const matchesSemester =
      semesterFilter === "all" ||
      (semesterFilter === "1st" && question.semester === "1st") ||
      (semesterFilter === "2nd" && question.semester === "2nd");

    return matchesYear && matchesSemester;
  });

  const handleDownload = async (filePath: string | undefined) => {
    try {
      if (!filePath) {
        toast({
          title: "File Unavailable",
          description: "Sorry, this question does not have an associated file.",
          variant: "destructive"
        });
        return;
      }

      const downloadUrl = filePath.startsWith('http') ? filePath : `${API_BASE_URL}/${filePath}`;
      window.open(downloadUrl, '_blank');

      toast({
        title: "Download Started",
        description: "Your file should begin downloading shortly."
      });
    } catch (error) {
      console.error('Error initiating download:', error);
      toast({
        title: "Download failed",
        description: "There was an error accessing the file.",
        variant: "destructive"
      });
    }
  };

  const NavItem = ({ icon: Icon, label, value }: { icon: any, label: string, value: string }) => (
    <button
      onClick={() => {
        setActiveTab(value as any);
        setIsSidebarOpen(false);
        setSearchTerm("");
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === value
        ? "bg-nacos-primary-800 text-white shadow-lg shadow-nacos-primary-900/20 font-medium"
        : "text-nacos-primary-200 hover:bg-nacos-primary-800/50 hover:text-white"
        }`}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
      {value === "bookmarks" && <span className="ml-auto bg-nacos-primary-700 text-white text-[10px] px-2 py-0.5 rounded-full">0</span>}
    </button>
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
              <p className="text-xs text-nacos-primary-300">Student Portal</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="px-4 text-xs font-semibold text-nacos-primary-400 uppercase tracking-wider mb-2">Menu</p>
            <NavItem icon={LayoutDashboard} label="Dashboard" value="dashboard" />
            <NavItem icon={BookOpen} label="My Courses" value="courses" />
            <NavItem icon={Clock} label="Recent History" value="recent" />
            <NavItem icon={Bookmark} label="Bookmarks" value="bookmarks" />
          </div>
        </div>

        <div>
          <div className="p-4 bg-nacos-primary-800/50 rounded-2xl border border-nacos-primary-700 mb-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-nacos-secondary-500 to-emerald-400 flex items-center justify-center text-nacos-primary-900 font-bold text-lg">
                {user?.email?.charAt(0).toUpperCase() || 'S'}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium truncate text-white">{user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Student'}</p>
                <p className="text-xs text-nacos-primary-300 truncate">{user?.email || 'student@example.com'}</p>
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
              {activeTab === 'dashboard' ? 'Overview' :
                activeTab === 'recent' ? 'Recent History' :
                  activeTab === 'bookmarks' ? 'Saved Questions' : 'My Courses'}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search questions, courses..."
                className="w-full h-10 pl-10 pr-4 bg-gray-50 border-none rounded-full text-sm focus:ring-2 focus:ring-nacos-primary-500/20 focus:bg-white transition-all outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="relative p-2 text-gray-400 hover:text-nacos-primary-600 hover:bg-nacos-primary-50 rounded-full transition-all">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-10 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">

          {/* Welcome Banner */}
          {activeTab === "dashboard" && (
            <div className="mb-10 w-full bg-gradient-to-r from-nacos-primary-900 to-nacos-primary-700 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-nacos-primary-900/10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-nacos-secondary-500/10 rounded-full -ml-10 -mb-10 blur-2xl"></div>

              <div className="relative z-10 max-w-2xl">
                <h2 className="text-3xl font-bold mb-3">Welcome back, Scholar! 🎓</h2>
                <p className="text-nacos-primary-100 mb-8 max-w-lg leading-relaxed">
                  You've completed <span className="font-bold text-white">0 questions</span> this week. Keep up the momentum to ace your upcoming exams.
                </p>
                <div className="flex gap-4">
                  <Button className="bg-white text-nacos-primary-900 hover:bg-nacos-primary-50 font-semibold border-none">
                    Browse New Uploads
                  </Button>
                  <Button variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10 hover:text-white">
                    View Schedule
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Filters & Grid */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Recommended for you</h3>
                <p className="text-sm text-gray-500">Based on your level and department</p>
              </div>

              <div className="flex gap-3 w-full sm:w-auto">
                <Select value={yearFilter} onValueChange={setYearFilter}>
                  <SelectTrigger className="w-[140px] bg-white border-gray-200">
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Years</SelectItem>
                    {Array.from(new Set(questionsList.map(q => q.year))).sort().reverse().map((year) => (
                      <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={semesterFilter} onValueChange={setSemesterFilter}>
                  <SelectTrigger className="w-[140px] bg-white border-gray-200">
                    <SelectValue placeholder="Semester" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Semesters</SelectItem>
                    <SelectItem value="1st">1st Semester</SelectItem>
                    <SelectItem value="2nd">2nd Semester</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
              {loading ? (
                <div className="col-span-full py-20 flex flex-col items-center justify-center text-center">
                  <Loader2 className="w-10 h-10 animate-spin text-nacos-primary-600 mb-4" />
                  <p className="text-gray-500">Loading questions...</p>
                </div>
              ) : filteredQuestions.length > 0 ? (
                filteredQuestions.map((question) => (
                  <CourseCard
                    key={question.id || question._id || Math.random().toString()} // Fallback key
                    courseCode={question.course_code}
                    title={question.title}
                    year={question.year}
                    semester={question.semester as "1st" | "2nd"}
                    questionCount={1}
                    isNew={new Date(question.created_at || Date.now()).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000}
                    filePath={question.file_path || ""} // Ensure string
                    onDownload={() => handleDownload(question.file_path)}
                  />
                ))
              ) : (
                <div className="col-span-full py-20 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Search className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">No questions found</h3>
                  <p className="text-gray-500 max-w-xs mx-auto mt-2">
                    Try adjusting your search terms or filters.
                  </p>
                  {activeTab === 'bookmarks' && (
                    <p className="text-xs text-gray-400 mt-4">(Bookmark feature might need backend updates)</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
