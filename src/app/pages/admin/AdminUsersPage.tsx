import { Eye, Trash2, UserCheck, UserX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { deleteLocalUser, getAdminUsers, getSavedUsers, updateLocalUser } from "../../../api/api";
import { toast } from "sonner";

function formatDate(value?: string) {
  return value ? new Date(value).toLocaleDateString() : "-";
}

function getStatusClass(status?: string) {
  return status === "disabled"
    ? "bg-red-100 text-red-700"
    : "bg-green-100 text-green-700";
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState(() => getSavedUsers());
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  useEffect(() => {
    const refreshUsers = async () => {
      setIsLoading(true);
      const localUsers = getSavedUsers();
      setUsers(localUsers);
      const result = await getAdminUsers();
      const nextUsers = result.users || localUsers;
      setUsers(nextUsers);
      setIsLoading(false);
    };

    refreshUsers();
    window.addEventListener("focus", refreshUsers);
    window.addEventListener("storage", refreshUsers);
    document.addEventListener("visibilitychange", refreshUsers);

    return () => {
      window.removeEventListener("focus", refreshUsers);
      window.removeEventListener("storage", refreshUsers);
      document.removeEventListener("visibilitychange", refreshUsers);
    };
  }, []);

  const handleToggleStatus = (user: any) => {
    if (user.role === "admin") {
      toast.error("Default admin account cannot be disabled.");
      return;
    }

    const nextStatus = user.status === "disabled" ? "active" : "disabled";
    setUsers(updateLocalUser(user.email, { ...user, status: nextStatus }));
    toast.success(`User ${nextStatus === "disabled" ? "disabled" : "enabled"} successfully.`);
  };

  const handleDeleteUser = (user: any) => {
    if (user.role === "admin") {
      toast.error("Default admin account cannot be deleted.");
      return;
    }

    const confirmed = window.confirm(`Delete user ${user.email}? This removes the locally saved account.`);
    if (!confirmed) return;

    setUsers(deleteLocalUser(user.email));
    toast.success("User deleted successfully.");
  };

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div>
        <h2 className="text-2xl font-semibold mb-1">User Management</h2>
        <p className="text-muted-foreground">View, disable, enable, or remove locally registered client accounts.</p>
      </div>

      <div className="bg-white rounded-2xl p-4 md:p-8 shadow-sm border border-border overflow-hidden surface-card">
        <div className="table-scroll">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                {["User ID", "Name", "Email", "Phone", "Role", "Created Date", "Status", "Actions"].map((heading) => (
                  <th key={heading} className="px-4 py-3 text-left font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-muted-foreground">
                    <span className="inline-flex items-center gap-2"><span className="spinner text-primary" /> Loading users...</span>
                  </td>
                </tr>
              )}
              {!users.length && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground empty-state">
                    No registered users yet.
                  </td>
                </tr>
              )}
              {users.map((user) => {
                const isAdmin = user.role === "admin";
                const isDisabled = user.status === "disabled";
                const StatusIcon = isDisabled ? UserCheck : UserX;

                return (
                  <tr key={user.email || user.id} className="hover:bg-muted/40 transition-colors">
                    <td className="px-4 py-3 font-mono text-sm">{user.id}</td>
                    <td className="px-4 py-3 font-medium">{user.name}</td>
                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3">{user.phone}</td>
                    <td className="px-4 py-3"><span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm">{user.role}</span></td>
                    <td className="px-4 py-3">{user.date || formatDate(user.created_at)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded-lg text-sm ${getStatusClass(user.status)}`}>{user.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button aria-label={`View ${user.name}`} onClick={() => setSelectedUser(user)} className="p-2 hover:bg-muted rounded-lg interactive-button">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          aria-label={`${isDisabled ? "Enable" : "Disable"} ${user.name}`}
                          onClick={() => handleToggleStatus(user)}
                          disabled={isAdmin}
                          className="p-2 hover:bg-muted rounded-lg interactive-button disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <StatusIcon className="w-4 h-4" />
                        </button>
                        <button
                          aria-label={`Delete ${user.name}`}
                          onClick={() => handleDeleteUser(user)}
                          disabled={isAdmin}
                          className="p-2 hover:bg-destructive/10 rounded-lg interactive-button disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-border shadow-xl w-full max-w-lg surface-card">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h3 className="text-xl font-semibold">User Details</h3>
              <button aria-label="Close user details" onClick={() => setSelectedUser(null)} className="p-2 hover:bg-muted rounded-lg interactive-button">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              {[
                ["User ID", selectedUser.id],
                ["Name", selectedUser.name],
                ["Email", selectedUser.email],
                ["Phone", selectedUser.phone],
                ["Role", selectedUser.role],
                ["Status", selectedUser.status],
                ["Created Date", selectedUser.date || formatDate(selectedUser.created_at)],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 p-3 bg-muted/40 rounded-xl">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-medium text-right">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
