import express from 'express';
import { requireAdmin } from '../middlewares/auth.middleware.js';
import { AppDataSource } from '../config/data-source.js';
import { User } from '../entity/User.schema.js';
import { Ride } from '../entity/Ride.schema.js';
import { Scooter } from '../entity/Scooter.schema.js';
import {
    createScooter,
    deleteScooter,
    getAllScooters,
    updateScooter
} from '../controllers/scooter.controller.js';

const router = express.Router();
const userRepo = () => AppDataSource.getRepository(User);
const rideRepo = () => AppDataSource.getRepository(Ride);

const formatRide = ({ user, ...ride }) => ({
    ...ride,
    user: user ? { id: user.id, email: user.email, name: user.name } : null
});

router.use(requireAdmin);

router.param('id', (req, res, next, id) => {
    if (!/^\d{1,9}$/.test(id)) {
        return res.status(400).json({ message: 'Invalid id' });
    }
    next();
});

router.get('/', async (req, res) => {
    const completed = { status: 'completed' };
    const [totalUsers, totalRides, activeRides, totalRevenue, averageDuration, popular] = await Promise.all([
        userRepo().count(),
        rideRepo().count(),
        rideRepo().countBy({ status: 'active' }),
        rideRepo().sum('totalCost', completed),
        rideRepo().average('duration', completed),
        rideRepo().createQueryBuilder('ride')
            .select('ride.startLocation', 'location')
            .where('ride.startLocation IS NOT NULL')
            .groupBy('ride.startLocation')
            .orderBy('COUNT(*)', 'DESC')
            .limit(1)
            .getRawOne()
    ]);

    res.json({
        totalUsers,
        totalRides,
        activeRides,
        totalRevenue: Number(totalRevenue ?? 0),
        averageDuration: Math.round(averageDuration ?? 0),
        mostPopularLocation: popular?.location ?? null
    });
});

router.get('/scooters', getAllScooters);
router.post('/scooters', createScooter);
router.put('/scooters/:id', updateScooter);
router.delete('/scooters/:id', deleteScooter);

router.get('/users', async (req, res) => {
    const users = await userRepo().find({
        select: { id: true, email: true, name: true, role: true },
        order: { id: 'ASC' }
    });
    res.json(users);
});

router.delete('/users/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (id === req.userId) {
        return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    // Deleting now would leave the scooter marked in use with nobody able to end the ride.
    if (await rideRepo().existsBy({ userId: id, status: 'active' })) {
        return res.status(400).json({ message: 'User has an active ride' });
    }

    const { affected } = await userRepo().delete(id);
    if (!affected) {
        return res.status(404).json({ message: 'User not found' });
    }

    res.json({ success: true, message: 'User deleted successfully' });
});

router.put('/users/:id/role', async (req, res) => {
    const id = Number(req.params.id);
    const role = req.body?.role;

    if (!['user', 'admin'].includes(role)) {
        return res.status(400).json({ message: 'Invalid role' });
    }
    if (id === req.userId) {
        return res.status(400).json({ message: 'Cannot change your own role' });
    }

    const user = await userRepo().findOneBy({ id });
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    user.role = role;
    await userRepo().save(user);

    res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
});

router.get('/rides', async (req, res) => {
    const rides = await rideRepo().find({
        order: { startTime: 'DESC' },
        relations: { user: true }
    });
    res.json(rides.map(formatRide));
});

router.get('/rides/:id', async (req, res) => {
    const ride = await rideRepo().findOne({
        where: { id: Number(req.params.id) },
        relations: { user: true }
    });

    if (!ride) {
        return res.status(404).json({ message: 'Ride not found' });
    }

    res.json(formatRide(ride));
});

router.delete('/rides/:id', async (req, res) => {
    const deleted = await AppDataSource.transaction(async (manager) => {
        const ride = await manager.findOne(Ride, {
            where: { id: Number(req.params.id) },
            lock: { mode: 'pessimistic_write' }
        });
        if (!ride) return false;

        if (ride.status === 'active') {
            await manager.update(Scooter, ride.scooterId, { status: 'available' });
        }
        await manager.delete(Ride, ride.id);
        return true;
    });

    if (!deleted) {
        return res.status(404).json({ message: 'Ride not found' });
    }

    res.json({ success: true, message: 'Ride deleted successfully' });
});

export default router;
