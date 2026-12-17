import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.tsx";
import WakeNotice from "./WakeNotice.tsx";

function Layout() {
    return (
        <>
            <Navbar />
            <main>
                <Outlet />
            </main>
            <WakeNotice />
        </>
    );
}

export default Layout;
