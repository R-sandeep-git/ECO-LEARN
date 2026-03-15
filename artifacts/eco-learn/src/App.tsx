import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

// Pages
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import Dashboard from "@/pages/user/Dashboard";
import Lessons from "@/pages/user/Lessons";
import Projects from "@/pages/user/Projects";
import Resources from "@/pages/user/Resources";
import Progress from "@/pages/user/Progress";
import AdminDashboard from "@/pages/admin/Dashboard";
import ManageLessons from "@/pages/admin/ManageLessons";
import ManageProjects from "@/pages/admin/ManageProjects";
import ManageResources from "@/pages/admin/ManageResources";
import AdminUsers from "@/pages/admin/Users";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Redirect to="/login" />} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />

      {/* User Routes */}
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/lessons" component={Lessons} />
      <Route path="/projects" component={Projects} />
      <Route path="/resources" component={Resources} />
      <Route path="/progress" component={Progress} />

      {/* Admin Routes */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/lessons" component={ManageLessons} />
      <Route path="/admin/projects" component={ManageProjects} />
      <Route path="/admin/resources" component={ManageResources} />
      <Route path="/admin/users" component={AdminUsers} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
