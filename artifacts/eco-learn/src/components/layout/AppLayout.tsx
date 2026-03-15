import { ReactNode } from "react";
import { Navbar } from "./Navbar";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background relative selection:bg-primary/20">
      {/* Decorative background elements */}
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none -z-10" />
      
      <Navbar />
      
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
        {children}
      </main>

      <footer className="mt-auto py-8 border-t border-border/40 text-center text-sm text-muted-foreground">
        <div className="container max-w-7xl mx-auto px-4">
          <p>© {new Date().getFullYear()} EcoLearn. Nurturing sustainable futures.</p>
        </div>
      </footer>
    </div>
  );
}
