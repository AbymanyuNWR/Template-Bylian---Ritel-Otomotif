require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Car = require('./models/Car');
const Branch = require('./models/Branch');

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB for seeding...');

        // Clear existing data
        await User.deleteMany();
        await Car.deleteMany();
        await Branch.deleteMany();

        // Seed Branches
        const branches = await Branch.create([
            {
                city: 'Tegal',
                address: 'Jl. Raya Tegal No. 123',
                coordinates: { lat: -6.867, lng: 109.133 },
                phone: '0283-123456',
                hours: '08:00-20:00'
            },
            {
                city: 'Jakarta',
                address: 'Jl. Sudirman No. 45',
                coordinates: { lat: -6.208, lng: 106.845 },
                phone: '021-9876543',
                hours: '08:00-22:00'
            },
            {
                city: 'Bandung',
                address: 'Jl. Braga No. 10',
                coordinates: { lat: -6.917, lng: 107.619 },
                phone: '022-555666',
                hours: '07:00-21:00'
            }
        ]);

        // Seed Users
        const admin = await User.create({
            name: 'Admin ByLian',
            email: 'admin@bylian.com',
            password: 'Password123!',
            role: 'admin',
            phone: '081200000000'
        });

        // Seed Cars
        await Car.create([
            {
                name: 'Toyota Avanza',
                type: 'MPV',
                transmission: 'Automatic',
                pricePerDay: 350000,
                availableCities: ['Tegal', 'Jakarta', 'Bandung'],
                images: ['https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&q=80&w=800'],
                specs: { seats: 7, fuelType: 'Gasoline', ac: true, other: { gps: true, insurance: true } },
                availability: [{ date: new Date(), status: 'available', branchId: branches[0]._id }]
            },
            {
                name: 'Mitsubishi Pajero Sport',
                type: 'SUV',
                transmission: 'Automatic',
                pricePerDay: 850000,
                availableCities: ['Jakarta', 'Surabaya'],
                images: ['https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800'],
                specs: { seats: 7, fuelType: 'Diesel', ac: true, other: { gps: true, insurance: true } },
                availability: [{ date: new Date(), status: 'available', branchId: branches[1]._id }]
            },
            {
                name: 'Honda Civic',
                type: 'Sedan',
                transmission: 'Automatic',
                pricePerDay: 600000,
                availableCities: ['Jakarta', 'Bandung'],
                images: ['https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80&w=800'],
                specs: { seats: 5, fuelType: 'Gasoline', ac: true, other: { gps: true, insurance: true } },
                availability: [{ date: new Date(), status: 'available', branchId: branches[1]._id }]
            }
        ]);

        console.log('Data Seeded Successfully!');
        process.exit();
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedData();
