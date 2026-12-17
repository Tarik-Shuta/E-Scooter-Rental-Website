import { Link, NavLink } from "react-router-dom";
import logo from "../assets/logo-mark.webp";
import { useUser } from "../hooks/useUser.ts";

const linkClass =
    "flex h-16 items-center border-b-4 border-transparent px-2 pt-1 font-semibold hover:text-priority aria-[current=page]:border-priority sm:px-3";

function Navbar() {
    const user = useUser();

    return (
        <header className="sticky top-0 z-20 border-b border-line bg-night">
            <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
                <Link to="/" className="flex items-center gap-3 font-sign text-xl font-bold">
                    <img src={logo} alt="" className="h-9 w-auto brightness-0 invert" />
                    <span className="max-sm:sr-only">Urban Move</span>
                </Link>

                <div className="flex items-center gap-1 sm:gap-3">
                    <NavLink to="/map" className={linkClass}>Map</NavLink>
                    {user?.role === "admin" && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
                    {user ? (
                        <NavLink to="/profile" className={linkClass}>Account</NavLink>
                    ) : (
                        <>
                            <NavLink to="/login" className={linkClass}>Log in</NavLink>
                            <Link to="/signup" className="btn btn-blue">Sign up</Link>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
}

export default Navbar;
