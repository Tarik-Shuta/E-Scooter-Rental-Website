import { NavLink, Outlet } from "react-router-dom";

const tabs = [
    { to: "/admin", label: "Overview" },
    { to: "/admin/fleet", label: "Fleet" },
    { to: "/admin/rides", label: "Rides" },
    { to: "/admin/users", label: "Users" },
];

function AdminLayout() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <title>Admin | Urban Move</title>
            <h1 className="text-4xl">Admin</h1>
            <nav aria-label="Admin" className="mt-6 mb-8 flex gap-1 overflow-x-auto border-b border-line">
                {tabs.map(({ to, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end
                        className="border-b-4 border-transparent px-4 py-3 font-semibold text-muted hover:text-chalk aria-[current=page]:border-priority aria-[current=page]:text-chalk"
                    >
                        {label}
                    </NavLink>
                ))}
            </nav>
            <Outlet />
        </div>
    );
}

export default AdminLayout;
