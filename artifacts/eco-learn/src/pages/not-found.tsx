import { AppLayout } from "@/components/layout/AppLayout";
import { Leaf } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <AppLayout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="bg-primary/10 p-6 rounded-full mb-6">
          <Leaf className="w-16 h-16 text-primary opacity-50" />
        </div>
        <h1 className="text-6xl font-display font-bold text-foreground mb-4">404</h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-md">
          Oops! Looks like this page has been recycled or doesn't exist yet.
        </p>
        <Link href="/" className="bg-foreground text-background px-6 py-3 rounded-xl font-bold hover:bg-primary transition-colors shadow-lg">
          Return Home
        </Link>
      </div>
    </AppLayout>
  );
}
