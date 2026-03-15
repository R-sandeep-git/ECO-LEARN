import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Leaf, ArrowRight, Loader2 } from "lucide-react";

export default function Login() {
  const { login, isLoggingIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login({ email, password });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Image Panel */}
      <div className="hidden md:flex md:w-1/2 bg-primary/10 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 mix-blend-multiply" />
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`}
          alt="Forest canopy illustration"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="relative z-10 glass p-12 rounded-3xl max-w-lg text-center">
          <div className="bg-primary/20 p-4 rounded-2xl inline-block mb-6 backdrop-blur-md">
            <Leaf className="w-12 h-12 text-primary" />
          </div>
          <h1 className="font-display font-bold text-4xl text-foreground mb-4">
            Welcome back to EcoLearn
          </h1>
          <p className="text-lg text-muted-foreground">
            Continue your journey towards a more sustainable and mindful lifestyle.
          </p>
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center md:text-left">
            <Link href="/" className="inline-flex items-center gap-2 md:hidden mb-8">
              <Leaf className="h-6 w-6 text-primary" />
              <span className="font-display font-bold text-xl">EcoLearn</span>
            </Link>
            <h2 className="font-display font-bold text-3xl text-foreground mb-2">Sign in</h2>
            <p className="text-muted-foreground">Enter your details to access your account</p>
          </div>

          <div className="bg-secondary/30 p-4 rounded-xl border border-primary/20 text-sm text-muted-foreground mb-6">
            <span className="font-bold text-foreground">Demo Accounts:</span><br/>
            User: user@ecolearn.com / user123<br/>
            Admin: admin@ecolearn.com / admin123
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Email Address</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                placeholder="you@example.com"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit" 
              disabled={isLoggingIn}
              className="w-full py-3.5 px-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center disabled:opacity-70 disabled:transform-none"
            >
              {isLoggingIn ? (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Signing in...</>
              ) : (
                <>Sign In <ArrowRight className="w-5 h-5 ml-2" /></>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link href="/register" className="font-bold text-primary hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
