
import express from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { AppDataSource } from '../config/data-source.js';
import { Scooter } from '../entity/Scooter.schema.js';

const router = express.Router();

router.get('/available', authMiddleware, async (req, res) => {
    try {
        console.log('Fetching available scooters...');
        console.log('User ID:', req.userId);

        const scooterRepo = AppDataSource.getRepository(Scooter);

        const allScooters = await scooterRepo.find();
        console.log('All scooters in DB:', allScooters);

        const scooters = await scooterRepo.find({
            where: { status: 'available' }
        });

        console.log(`Found ${scooters.length} available scooters:`, scooters);

        res.json(scooters);
    } catch (error) {
        console.error('Error fetching scooters:', error);
        res.status(500).json({
            message: 'Failed to fetch scooters',
            error: error.message,
            stack: error.stack
        });
    }
});


router.get('/test', async (req, res) => {
    try {
        console.log('🧪 Testing scooter route...');
        const scooterRepo = AppDataSource.getRepository(Scooter);
        const scooters = await scooterRepo.find();

        res.json({
            message: 'Test successful',
            count: scooters.length,
            scooters: scooters
        });
    } catch (error) {
        console.error('Test error:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;