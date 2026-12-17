import { lazy, Suspense } from 'react';
import { Navigate, Routes, Route } from 'react-router-dom';
import Home from './pages/Home.tsx';
import Layout from "./components/Layout.tsx";
import Login from './pages/Login.tsx';
import Signup from "./pages/Signup.tsx";
import Rides from "./pages/Rides.tsx";
import Profile from "./pages/Profile.tsx";
import AdminDashboard from "./pages/AdminDashboard.tsx";
import AdminRides from "./pages/AdminRides.tsx";
import RideHistory from "./components/RideHistory.tsx";
import AdminRoute from "./routes/AdminRoute.tsx";
import PublicRoute from "./routes/PublicRoute.tsx";
import PrivateRoute from "./routes/PrivateRoute.tsx";

// Mapbox is most of the bundle, so only the map page loads it.
const Map = lazy(() => import("./components/Map.tsx"));

function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
                <Route path="/map" element={<Suspense fallback={<p className="p-8">Loading map...</p>}><Map /></Suspense>} />
                <Route path="/rides" element={<PrivateRoute><Rides /></PrivateRoute>} />
                <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
                <Route path="/ridehistory" element={<PrivateRoute><RideHistory /></PrivateRoute>} />
                <Route path="/admindashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                <Route path="/adminrides" element={<AdminRoute><AdminRides /></AdminRoute>} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
        </Routes>
    );
}

export default App;
