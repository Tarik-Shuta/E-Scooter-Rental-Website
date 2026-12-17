import logo from "../assets/logo.webp";
import { Link, useNavigate } from "react-router-dom";
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { useState, useEffect } from 'react';
import { clearSession } from "../services/api.ts";

const readSession = () => ({
    isLoggedIn: !!localStorage.getItem("token"),
    isAdmin: JSON.parse(localStorage.getItem("user") || "{}").role === "admin",
});

const pillClass = "rounded-md bg-black px-3 py-2 sm:px-4 text-base sm:text-lg font-medium text-white hover:bg-gray-800 transition-colors shadow-md";
const itemClass = "block w-full rounded-none bg-transparent px-4 py-2 text-center text-sm text-gray-300 data-focus:bg-white/5";

function Navbar() {
    const navigate = useNavigate();
    const [{ isLoggedIn, isAdmin }, setSession] = useState(readSession);

    useEffect(() => {
        const handleAuthChange = () => setSession(readSession());

        window.addEventListener("authChange", handleAuthChange);
        window.addEventListener("storage", handleAuthChange);

        return () => {
            window.removeEventListener("authChange", handleAuthChange);
            window.removeEventListener("storage", handleAuthChange);
        };
    }, []);

    const handleLogout = () => {
        clearSession();
        navigate("/login");
    };

    return (
        <nav className="fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-[#003A6B] p-2 sm:pr-10">
            <Link to="/">
                <img src={logo} className="size-15 bg-black object-contain rounded-xl" alt="Urban Move home" />
            </Link>

            <div className="flex items-center gap-2 sm:gap-6">
                <Link to="/" className={pillClass}>Home</Link>
                <Link to="/map" className={pillClass}>Map</Link>
                {!isLoggedIn && (
                    <Link to="/login" className={`${pillClass} hidden sm:block`}>Login</Link>
                )}

                <Menu as="div" className="relative">
                    <MenuButton className={pillClass}>Options</MenuButton>

                    <MenuItems className="absolute right-0 z-10 mt-2 w-56 rounded-md bg-gray-800 py-1 shadow-lg focus:outline-none">
                        {isAdmin && (
                            <MenuItem>
                                <Link to="/admindashboard" className={`${itemClass} font-semibold text-red-400`}>Admin Panel</Link>
                            </MenuItem>
                        )}
                        {isLoggedIn ? (
                            <>
                                <MenuItem>
                                    <Link to="/profile" className={itemClass}>Profile</Link>
                                </MenuItem>
                                <MenuItem>
                                    <Link to="/rides" className={itemClass}>Ride</Link>
                                </MenuItem>
                                <MenuItem>
                                    <button onClick={handleLogout} className={itemClass}>Sign out</button>
                                </MenuItem>
                            </>
                        ) : (
                            <MenuItem>
                                <Link to="/login" className={itemClass}>Login</Link>
                            </MenuItem>
                        )}
                    </MenuItems>
                </Menu>
            </div>
        </nav>
    );
}

export default Navbar;
