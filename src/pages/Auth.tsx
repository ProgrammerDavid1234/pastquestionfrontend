
import { useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, BookOpen, GraduationCap, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const Auth = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();
  const { toast } = useToast();

  const [isLogin, setIsLogin] = useState(!searchParams.get("register"));
  const [userType, setUserType] = useState<"student" | "teacher">((searchParams.get("role") as "student" | "teacher") || "student");
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await signIn(email, password);
      toast({
        title: "Welcome back!",
        description: "Successfully signed in.",
      });
      navigate(userType === "teacher" ? "/teacher/dashboard" : "/student/dashboard");
    } catch (error: any) {
      toast({
        title: "Login failed",
        description: error.response?.data?.message || "Invalid credentials. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "Please make sure your passwords match.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await signUp(email, password, userType, fullName);
      toast({
        title: "Account created",
        description: "Your account has been successfully created. Please log in.",
      });
      setIsLogin(true); // Switch to login view
    } catch (error: any) {
      toast({
        title: "Registration failed",
        description: error.response?.data?.message || "Could not create account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex font-sans">
      {/* Left Panel - Brand & Aesthetics */}
      <div className="hidden lg:flex w-1/2 relative bg-nacos-primary-900 flex-col justify-between p-16 text-white overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=2073&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-nacos-primary-900 via-nacos-primary-800 to-nacos-secondary-900/90"></div>

        {/* Abstract Shapes */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-nacos-secondary-500/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-nacos-primary-400/10 blur-3xl"></div>

        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-2 text-white/80 hover:text-white transition-colors group w-fit">
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Back to website</span>
          </Link>
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm mb-6">
              <span className="flex h-2 w-2 rounded-full bg-nacos-secondary-400"></span>
              <span className="text-xs font-medium tracking-wide uppercase">The Official Archive</span>
            </div>
            <h1 className="text-5xl font-bold leading-tight mb-6">
              Access the knowledge <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-nacos-secondary-400 to-emerald-200">
                of the past.
              </span>
            </h1>
            <p className="text-lg text-nacos-primary-100/90 leading-relaxed font-light">
              Join thousands of scholars using NACOS Pastquestions to prepare effectively. Organized, verifiable, and constantly updated resources for your academic success.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 pt-8 border-t border-white/10">
            <div>
              <h3 className="text-2xl font-bold text-white mb-1">5+</h3>
              <p className="text-sm text-nacos-primary-200">Years of History</p>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white mb-1">100%</h3>
              <p className="text-sm text-nacos-primary-200">Verified Questions</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-nacos-primary-300">
          © {new Date().getFullYear()} NACOS. Built for students, by students.
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white relative">

        {/* Mobile Back Link */}
        <div className="absolute top-6 left-6 lg:hidden">
          <Link to="/" className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Home</span>
          </Link>
        </div>

        <div className="w-full max-w-[400px] space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
              {isLogin ? "Welcome back" : "Create an account"}
            </h2>
            <p className="text-gray-500">
              {isLogin ? "Please enter your details to sign in." : "Start your seamless learning journey today."}
            </p>
          </div>

          <form onSubmit={isLogin ? handleLogin : handleSignup} className="space-y-5">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="fullname">Full Name</Label>
                <Input
                  id="fullname"
                  placeholder="Enter your full name"
                  className="h-11 bg-white border-gray-200 focus:border-nacos-primary-500 focus:ring-nacos-primary-500/20 transition-all rounded-lg"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="student@university.edu"
                className="h-11 bg-white border-gray-200 focus:border-nacos-primary-500 focus:ring-nacos-primary-500/20 transition-all rounded-lg"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                {isLogin && (
                  <Link to="/forgot-password" className="text-xs font-medium text-nacos-primary-600 hover:text-nacos-primary-700 hover:underline">
                    Forgot password?
                  </Link>
                )}
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="h-11 bg-white border-gray-200 focus:border-nacos-primary-500 focus:ring-nacos-primary-500/20 transition-all rounded-lg"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="confirm-pass">Confirm Password</Label>
                <Input
                  id="confirm-pass"
                  type="password"
                  placeholder="••••••••"
                  className="h-11 bg-white border-gray-200 focus:border-nacos-primary-500 focus:ring-nacos-primary-500/20 transition-all rounded-lg"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            )}

            {/* Minimalist Role Toggle */}
            <div className="pt-2">
              <Label className="mb-3 block text-xs font-semibold text-gray-500 uppercase tracking-wider">I am a</Label>
              <RadioGroup
                value={userType}
                onValueChange={(value) => setUserType(value as "student" | "teacher")}
                className="grid grid-cols-2 gap-3"
              >
                <div>
                  <RadioGroupItem value="student" id="student" className="peer sr-only" />
                  <Label
                    htmlFor="student"
                    className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 peer-data-[state=checked]:border-nacos-primary-600 peer-data-[state=checked]:bg-nacos-primary-50 peer-data-[state=checked]:text-nacos-primary-700 cursor-pointer transition-all"
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span className="font-medium">Student</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="teacher" id="teacher" className="peer sr-only" />
                  <Label
                    htmlFor="teacher"
                    className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 peer-data-[state=checked]:border-nacos-primary-600 peer-data-[state=checked]:bg-nacos-primary-50 peer-data-[state=checked]:text-nacos-primary-700 cursor-pointer transition-all"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span className="font-medium">Teacher</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Button
              className="w-full h-11 bg-nacos-primary-600 hover:bg-nacos-primary-700 text-white rounded-lg transition-all shadow-sm hover:shadow mt-4 font-semibold text-base"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Please wait...
                </>
              ) : (
                <>
                  {isLogin ? "Sign In" : "Create Account"}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-200" />
              </div>
            </div>

            <p className="text-center text-sm text-gray-600">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="font-semibold text-nacos-primary-600 hover:text-nacos-primary-700 hover:underline transition-colors"
              >
                {isLogin ? "Sign up" : "Log in"}
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Auth;
