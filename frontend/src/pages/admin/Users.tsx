import { useState } from "react";
import ConfirmDelete from "../../components/ConfirmDelete.tsx";
import Notice from "../../components/Notice.tsx";
import Table from "../../components/Table.tsx";
import { useApi } from "../../hooks/useApi.ts";
import { useUser } from "../../hooks/useUser.ts";
import API, { getErrorMessage } from "../../services/api.ts";
import type { User } from "../../types.ts";

function Users() {
    const me = useUser();
    const { data: users, error: loadError, reload } = useApi<User[]>("/admindashboard/users");
    const [deleting, setDeleting] = useState<User | null>(null);
    const [error, setError] = useState("");

    const changeRole = async (user: User, role: string) => {
        setError("");
        try {
            await API.put(`/admindashboard/users/${user.id}/role`, { role });
        } catch (err) {
            setError(getErrorMessage(err, "Could not change the role. Try again."));
        }
        reload();
    };

    return (
        <>
            <Notice text={error || loadError} />
            {!users && !loadError && <p className="text-muted">Loading users...</p>}
            {users && (
                <Table headers={["Name", "Email", "Role", "Actions"]}>
                    {users.map((user) => (
                        <tr key={user.id}>
                            <td className="font-semibold">{user.name}</td>
                            <td>{user.email}</td>
                            <td>
                                <select
                                    value={user.role}
                                    aria-label={`Role of ${user.email}`}
                                    disabled={user.id === me?.id}
                                    onChange={(e) => changeRole(user, e.target.value)}
                                    className="field w-auto disabled:opacity-50"
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </td>
                            <td>
                                {user.id === me?.id ? (
                                    <span className="px-5 text-muted">This is you</span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setDeleting(user)}
                                        aria-label={`Delete ${user.email}`}
                                        className="btn text-stop"
                                    >
                                        Delete
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </Table>
            )}
            {deleting && (
                <ConfirmDelete
                    name={deleting.email}
                    url={`/admindashboard/users/${deleting.id}`}
                    onClose={() => setDeleting(null)}
                    onDeleted={reload}
                />
            )}
        </>
    );
}

export default Users;
