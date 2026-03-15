import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Leaf, LogOut, Menu, UserCircle, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function Navbar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const navLinks = user?.role === 'admin' 
    ? [
        { label: 'Overview', href: '/admin' },
        { label: 'Lessons', href: '/admin/lessons' },
        { label: 'Projects', href: '/admin/projects' },
        { label: 'Resources', href: '/admin/resources' },
        { label: 'Users', href: '/admin/users' },
      ]
    : [
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Lessons', href: '/lessons' },
        { label: 'Projects', href: '/projects' },
        { label: 'Resources', href: '/resources' },
        { label: 'My Progress', href: '/progress' },
      ];

  if (!user) return null;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-7xl">
        <div className="flex items-center gap-8">
          <Link href={user.role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center gap-2 transition-transform hover:scale-105">
            <div className="bg-primary/10 p-2 rounded-xl text-primary">
              <Leaf className="h-6 w-6" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">
              Eco<span className="text-primary">Learn</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  location === link.href || (link.href !== '/admin' && link.href !== '/dashboard' && location.startsWith(link.href))
                    ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {user.role === 'user' && (
            <div className="hidden sm:flex items-center gap-2 bg-secondary/50 px-3 py-1.5 rounded-full border border-border/50">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-semibold text-foreground">
                {user.ecoPoints} <span className="text-muted-foreground font-medium">pts</span>
              </span>
            </div>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 bg-secondary/50 border border-border/50 hover:bg-secondary">
                {user.role === 'admin' ? <ShieldAlert className="h-5 w-5 text-destructive" /> : <UserCircle className="h-5 w-5 text-primary" />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {user.role === 'user' && (
                <DropdownMenuItem className="flex justify-between items-center cursor-default">
                  <span>Eco Level</span>
                  <span className="font-bold text-primary text-xs uppercase bg-primary/10 px-2 py-0.5 rounded-md">
                    {user.ecoPoints < 100 ? 'Seedling' : user.ecoPoints < 500 ? 'Explorer' : 'Champion'}
                  </span>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => logout()} className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer mt-1">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader className="mb-6">
                <SheetTitle className="flex items-center gap-2">
                  <Leaf className="h-5 w-5 text-primary" />
                  EcoLearn
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-2">
                {navLinks.map((link) => (
                  <Link 
                    key={link.href} 
                    href={link.href}
                    className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      location === link.href
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-secondary'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="h-px bg-border my-2" />
                <Button variant="ghost" className="justify-start text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => logout()}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
