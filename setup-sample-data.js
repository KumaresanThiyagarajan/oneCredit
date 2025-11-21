const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Product = require('./models/Product');

// Connect to MongoDB
async function connectDB() {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/statue-store');
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error('Database connection failed:', error);
        process.exit(1);
    }
}

// Sample data - 5 Divine Religious Statues
const sampleProducts = [
    {
        name: "Serene Buddha Meditation Statue",
        description: "Exquisite Buddha statue in peaceful meditation pose, crafted from premium white marble. This sacred piece radiates tranquility and wisdom, perfect for meditation spaces and home shrines. Hand-carved by master artisans with intricate detailing that captures the divine serenity of the Enlightened One.",
        price: 7500,
        category: "Religious",
        material: "Marble",
        dimensions: {
            height: 25,
            width: 18,
            depth: 15,
            unit: "cm"
        },
        weight: 5.2,
        images: ["https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=600&h=600&fit=crop&crop=center"],
        inStock: true,
        featured: true
    },
    {
        name: "Lord Ganesha Divine Brass Murti",
        description: "Magnificent Lord Ganesha statue in traditional sitting pose, crafted from pure brass with golden finish. The remover of obstacles and lord of beginnings, this beautiful murti features intricate trunk details, decorative crown, and blessing posture. Perfect for home temples and auspicious occasions.",
        price: 4200,
        category: "Religious",
        material: "Bronze",
        dimensions: {
            height: 20,
            width: 15,
            depth: 12,
            unit: "cm"
        },
        weight: 3.5,
        images: ["https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=600&fit=crop&crop=center"],
        inStock: true,
        featured: true
    },
    {
        name: "Nataraja Shiva Cosmic Dance Sculpture",
        description: "Spectacular Nataraja (Dancing Shiva) bronze sculpture depicting the cosmic dance of creation and destruction. This masterpiece shows Lord Shiva in his divine dance form, surrounded by the ring of fire, crushing the demon of ignorance. A symbol of the eternal cycle of life and the rhythm of the universe.",
        price: 8900,
        category: "Religious",
        material: "Bronze",
        dimensions: {
            height: 30,
            width: 25,
            depth: 18,
            unit: "cm"
        },
        weight: 4.8,
        images: ["https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=600&h=600&fit=crop&crop=center"],
        inStock: true,
        featured: true
    },
    {
        name: "Krishna with Flute Divine Marble Statue",
        description: "Enchanting Lord Krishna statue playing his divine flute, carved from pristine white marble. This beautiful piece captures the playful and loving nature of the divine cowherd, with flowing robes, decorative crown, and the iconic flute. Brings divine love and joy to any sacred space.",
        price: 6800,
        category: "Religious",
        material: "Marble",
        dimensions: {
            height: 28,
            width: 16,
            depth: 14,
            unit: "cm"
        },
        weight: 4.5,
        images: ["https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&h=600&fit=crop&crop=center"],
        inStock: true,
        featured: true
    },
    {
        name: "Sacred Cow Kamadhenu Brass Sculpture",
        description: "Divine Kamadhenu (Sacred Cow) statue representing the wish-fulfilling divine bovine goddess in Hindu tradition. Crafted from premium brass with intricate detailing, this sacred sculpture symbolizes abundance, prosperity, and maternal protection. Features beautiful ornamental designs and traditional styling that brings divine blessings to homes.",
        price: 5400,
        category: "Religious",
        material: "Bronze",
        dimensions: {
            height: 18,
            width: 28,
            depth: 12,
            unit: "cm"
        },
        weight: 3.8,
        images: ["https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=600&h=600&fit=crop&crop=center"],
        inStock: true,
        featured: false
    }
];

async function setupSampleData() {
    try {
        await connectDB();
        
        console.log('Creating default owner account...');
        
        // Create or update default owner
        let owner = await User.findOne({ username: 'owner' });
        if (!owner) {
            owner = new User({
                username: 'owner',
                email: 'owner@statuestore.com',
                password: 'owner123',
                name: 'Store Owner',
                role: 'owner'
            });
            await owner.save();
            console.log('✅ Default owner created (username: owner, password: owner)');
        } else {
            console.log('✅ Default owner already exists');
        }
        
        console.log('\nAdding sample products...');
        
        // Clear existing products
        await Product.deleteMany({});
        
        // Add sample products
        for (const productData of sampleProducts) {
            const product = new Product({
                ...productData,
                createdBy: owner._id
            });
            await product.save();
            console.log(`✅ Added: ${product.name}`);
        }
        
        console.log('\n🎉 Sample data setup completed successfully!');
        console.log('\n📋 Setup Summary:');
        console.log('================');
        console.log('👑 Owner Login: username = "owner", password = "owner123"');
        console.log(`📦 Products added: ${sampleProducts.length} divine religious statues`);
        console.log('🛍️ Categories: All Religious (Hindu Deities)');
        console.log('🏗️ Materials: Premium Bronze and Marble');
        console.log('🕉️ Deities: Buddha, Ganesha, Shiva (Nataraja), Krishna, Sacred Cow (Kamadhenu)');
        console.log('\n🚀 You can now run: npm start');
        console.log('🌐 Then visit: http://localhost:3000');
        
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Error setting up sample data:', error);
        process.exit(1);
    }
}

setupSampleData();