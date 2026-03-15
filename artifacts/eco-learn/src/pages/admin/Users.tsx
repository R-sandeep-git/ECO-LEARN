import { AppLayout } from "@/components/layout/AppLayout";
import { useAdminGetUsers } from "@workspace/api-client-react";
import { Users as UsersIcon, ShieldAlert, Leaf } from "lucide-react";
import { format } from "date-fns";

export default function Users() {
  const { data, isLoading } = useAdminGetUsers();
  const users = data?.users ?? [];

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Users</h1>
          <p className="text-muted-foreground mt-1">{users.length} registered users</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="h-16 rounded-2xl bg-muted animate-pulse" />)}</div>
        ) : (
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left px-5 py-3 text-sm font-semibold text-muted-foreground">User</th>
                  <th className="text-left px-5 py-3 text-sm font-semibold text-muted-foreground">Role</th>
                  <th className="text-left px-5 py-3 text-sm font-semibold text-muted-foreground">Eco Points</th>
                  <th className="text-left px-5 py-3 text-sm font-semibold text-muted-foreground">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, i) => (
                  <tr key={user.id} className={`border-b border-border/50 hover:bg-secondary/20 transition-colors ${i % 2 === 0 ? "" : "bg-secondary/10"}`}>
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="font-medium text-foreground">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full text-xs font-medium ${
                        user.role === "admin"
                          ? "bg-destructive/10 text-destructive"
                          : "bg-primary/10 text-primary"
                      }`}>
                        {user.role === "admin" ? <ShieldAlert className="h-3 w-3" /> : <Leaf className="h-3 w-3" />}
                        {user.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-foreground">{user.ecoPoints}</span>
                      <span className="text-xs text-muted-foreground ml-1">pts</span>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">
                      {format(new Date(user.joinedAt), "MMM d, yyyy")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
