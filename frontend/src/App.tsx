import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.tsx";
import Home from "./pages/Home.tsx";
import Auth from "./pages/Auth.tsx";
import RideMap from "./pages/RideMap.tsx";
import Profile from "./pages/Profile.tsx";
import AdminLayout from "./pages/admin/AdminLayout.tsx";
import Overview from "./pages/admin/Overview.tsx";
import Fleet from "./pages/admin/Fleet.tsx";
import AllRides from "./pages/admin/AllRides.tsx";
import Users from "./pages/admin/Users.tsx";
import { GuestOnly, RequireAdmin, RequireUser } from "./routes/guards.tsx";

function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/map" element={<RideMap />} />
                <Route element={<GuestOnly />}>
                    <Route path="/login" element={<Auth key="login" mode="login" />} />
                    <Route path="/signup" element={<Auth key="signup" mode="signup" />} />
                </Route>
                <Route element={<RequireUser />}>
                    <Route path="/profile" element={<Profile />} />
                </Route>
                <Route element={<RequireAdmin />}>
                    <Route path="/admin" element={<AdminLayout />}>
                        <Route index element={<Overview />} />
                        <Route path="fleet" element={<Fleet />} />
                        <Route path="rides" element={<AllRides />} />
                        <Route path="users" element={<Users />} />
                    </Route>
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
        </Routes>
    );
}

export default App;
