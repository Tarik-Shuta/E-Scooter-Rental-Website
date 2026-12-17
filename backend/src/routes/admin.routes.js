// routes/admin.js
import express from 'express';
import {authMiddleware, adminMiddleware, requireAdmin} from '../middlewares/auth.middleware.js';
import { AppDataSource } from '../config/data-source.js';
import { User } from '../entity/User.schema.js';
import { Ride } from '../entity/Ride.schema.js';

const router = express.Router();
const userRepo = () => AppDataSource.getRepository(User);
const rideRepo = () => AppDataSource.getRepository(Ride);


router.use(requireAdmin);

router.get('/', async (req, res) => {
    try {
        const totalUsers = await userRepo().count();
        const totalRides = await rideRepo().count();
        const activeRides = await rideRepo().count({ where: { status: 'active' } });

        const rides = await rideRepo().find({ where: { status: 'completed' } });
        const revenue = rides.reduce(
            (sum, ride) => sum + Number(ride.totalCost || 0),
            0
        );

        res.json({
            totalUsers,
            totalRides,
            activeRides,
            totalRevenue: revenue
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/users', async (req, res) => {
    try {
        const users = await userRepo().find({
            select: ['id', 'email', 'name', 'role']
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
router.delete('/users/:id', async (req, res) => {
    try {
        const userId = parseInt(req.params.id);
        if (userId === req.userId) {
            return res.status(400).json({
                message: 'Cannot delete your own account'
            });
}
        const user = await userRepo().findOne({
            where: { id: userId }
        });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }
        await userRepo().remove(user);

        res.json({
            success: true,
            message: 'User deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({
            message: 'Failed to delete user',
            error: error.message
        });
    }
});
router.put('/users/:id/role', async (req, res) => {
    try {
        const { role } = req.body;

        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        const user = await userRepo().findOne({ where: { id: parseInt(req.params.id) } });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.role = role;
        await userRepo().save(user);

        res.json({
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/rides', async (req, res) => {
    try {
        const rides = await rideRepo().find({
            order: { startTime: 'DESC' },
            relations: ['user']
        });

        const formattedRides = rides.map(ride => ({
            id: ride.id,
            userId: ride.userId,
            scooterId: ride.scooterId,
            startTime: ride.startTime,
            endTime: ride.endTime,
            startLocation: ride.startLocation,
            endLocation: ride.endLocation,
            duration: ride.duration,
            totalCost: ride.totalCost,
            status: ride.status,
            user: ride.user ? {
                id: ride.user.id,
                email: ride.user.email,
                name: ride.user.name
            } : null
        }));

        res.json(formattedRides);
    } catch (error) {
        console.error('Error fetching rides:', error);
        res.status(500).json({ message: error.message });
    }
});

router.get('/rides/stats', async (req, res) => {
    try {
        const allRides = await rideRepo().find();
        const completedRides = allRides.filter(r => r.status === 'completed');
        const activeRides = allRides.filter(r => r.status === 'active');

        const totalRevenue = completedRides.reduce((sum, ride) => {
            return sum + (parseFloat(ride.totalCost) || 0);
        }, 0);

        const averageDuration = completedRides.length > 0
            ? Math.round(completedRides.reduce((sum, ride) => sum + (ride.duration || 0), 0) / completedRides.length)
            : 0;

        const locationCounts = {};
        completedRides.forEach(ride => {
            const loc = ride.startLocation || 'Unknown';
            locationCounts[loc] = (locationCounts[loc] || 0) + 1;
        });

        const mostPopularLocation = Object.keys(locationCounts).length > 0
            ? Object.keys(locationCounts).reduce((a, b) =>
                locationCounts[a] > locationCounts[b] ? a : b
            )
            : 'Ilidza';

        res.json({
            totalRides: allRides.length,
            activeRides: activeRides.length,
            completedRides: completedRides.length,
            totalRevenue,
            averageDuration,
            mostPopularLocation
        });
    } catch (error) {
        console.error('Error fetching ride stats:', error);
        res.status(500).json({ message: error.message });
    }
});

router.get('/rides/:id', async (req, res) => {
    try {
        const rideId = parseInt(req.params.id);
        const ride = await rideRepo().findOne({
            where: { id: rideId },
            relations: ['user']
        });

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        res.json({
            id: ride.id,
            userId: ride.userId,
            scooterId: ride.scooterId,
            startTime: ride.startTime,
            endTime: ride.endTime,
            startLocation: ride.startLocation,
            endLocation: ride.endLocation,
            duration: ride.duration,
            totalCost: ride.totalCost,
            status: ride.status,
            user: ride.user ? {
                id: ride.user.id,
                email: ride.user.email,
                name: ride.user.name
            } : null
        });
    } catch (error) {
        console.error('Error fetching ride:', error);
        res.status(500).json({ message: error.message });
    }
});

router.delete('/rides/:id', async (req, res) => {
    try {
        const rideId = parseInt(req.params.id);
        const ride = await rideRepo().findOne({
            where: { id: rideId }
        });

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        await rideRepo().remove(ride);

        res.json({
            success: true,
            message: 'Ride deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting ride:', error);
        res.status(500).json({ message: error.message });
    }
});
export default router;