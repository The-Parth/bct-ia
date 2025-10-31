const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { ethers } = require('ethers');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware - CORS Configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];

app.use(cors({
    origin: function(origin, callback) {
        // Allow requests with no origin (like mobile apps, curl, Postman)
        if (!origin) return callback(null, true);
        
        // If ALLOWED_ORIGINS is empty, allow all origins in development
        if (allowedOrigins.length === 0 || allowedOrigins[0] === '') {
            return callback(null, true);
        }
        
        // Check if origin is in allowed list
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        
        // Allow localhost with any port in development
        if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
            if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
                return callback(null, true);
            }
        }
        
        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Contract ABI - Same as in frontend
const CONTRACT_ABI = [
    {
        "inputs": [],
        "stateMutability": "nonpayable",
        "type": "constructor"
    },
    {
        "inputs": [
            {
                "internalType": "string",
                "name": "_username",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "_email",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "_password",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "_phone",
                "type": "string"
            },
            {
                "internalType": "address",
                "name": "_userAddress",
                "type": "address"
            }
        ],
        "name": "createUser",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "getTotalUsers",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "_userAddress",
                "type": "address"
            }
        ],
        "name": "getUserByAddress",
        "outputs": [
            {
                "internalType": "string",
                "name": "username",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "email",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "phone",
                "type": "string"
            },
            {
                "internalType": "address",
                "name": "userAddress",
                "type": "address"
            },
            {
                "internalType": "uint256",
                "name": "createdAt",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "string",
                "name": "_username",
                "type": "string"
            }
        ],
        "name": "getUserByUsername",
        "outputs": [
            {
                "internalType": "string",
                "name": "username",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "email",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "phone",
                "type": "string"
            },
            {
                "internalType": "address",
                "name": "userAddress",
                "type": "address"
            },
            {
                "internalType": "uint256",
                "name": "createdAt",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "_userAddress",
                "type": "address"
            }
        ],
        "name": "isUserOfAddressCheck",
        "outputs": [
            {
                "internalType": "bool",
                "name": "",
                "type": "bool"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "string",
                "name": "_username",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "_password",
                "type": "string"
            }
        ],
        "name": "validate",
        "outputs": [
            {
                "internalType": "bool",
                "name": "",
                "type": "bool"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "owner",
        "outputs": [
            {
                "internalType": "address",
                "name": "",
                "type": "address"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    }
];

// Initialize blockchain connection
let provider;
let contract;
let ownerWallet;

function initializeBlockchain() {
    try {
        // Connect to Ganache
        provider = new ethers.providers.JsonRpcProvider(process.env.GANACHE_URL);
        
        // Create wallet with owner's private key
        ownerWallet = new ethers.Wallet(process.env.OWNER_PRIVATE_KEY, provider);
        
        // Connect to contract
        contract = new ethers.Contract(
            process.env.CONTRACT_ADDRESS,
            CONTRACT_ABI,
            ownerWallet
        );
        
        console.log('✅ Blockchain connection initialized');
        console.log('📝 Contract Address:', process.env.CONTRACT_ADDRESS);
        console.log('👤 Owner Address:', ownerWallet.address);
        
    } catch (error) {
        console.error('❌ Failed to initialize blockchain:', error.message);
        process.exit(1);
    }
}

// Health check endpoint
app.get('/api/health', async (req, res) => {
    try {
        const blockNumber = await provider.getBlockNumber();
        const totalUsers = await contract.getTotalUsers();
        const ownerAddress = await contract.owner();
        
        res.json({
            status: 'healthy',
            blockchain: {
                connected: true,
                blockNumber: blockNumber,
                contractAddress: process.env.CONTRACT_ADDRESS,
                ownerAddress: ownerAddress,
                totalUsers: totalUsers.toString()
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'unhealthy',
            error: error.message
        });
    }
});

// Register user endpoint
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password, phone, address } = req.body;
        
        // Validate input
        if (!username || !email || !password || !phone || !address) {
            return res.status(400).json({
                success: false,
                error: 'All fields are required'
            });
        }
        
        // Validate ethereum address
        if (!ethers.utils.isAddress(address)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid Ethereum address'
            });
        }
        
        console.log(`📝 Registering user: ${username} with address: ${address}`);
        
        // Check if user already exists
        const isRegistered = await contract.isUserOfAddressCheck(address);
        if (isRegistered) {
            return res.status(400).json({
                success: false,
                error: 'User with this address already registered'
            });
        }
        
        // Create user on blockchain (only owner can do this)
        const tx = await contract.createUser(
            username,
            email,
            password,
            phone,
            address
        );
        
        console.log('⏳ Transaction sent:', tx.hash);
        
        // Wait for transaction confirmation
        const receipt = await tx.wait();
        
        console.log('✅ User registered successfully!');
        console.log('📦 Block:', receipt.blockNumber);
        
        res.json({
            success: true,
            message: 'User registered successfully',
            transactionHash: tx.hash,
            blockNumber: receipt.blockNumber
        });
        
    } catch (error) {
        console.error('❌ Registration error:', error.message);
        
        let errorMessage = 'Registration failed';
        
        if (error.message.includes('User already exists')) {
            errorMessage = 'Username already taken';
        } else if (error.message.includes('Address already registered')) {
            errorMessage = 'This wallet address is already registered';
        } else if (error.message.includes('Only owner')) {
            errorMessage = 'Server configuration error: Not authorized';
        }
        
        res.status(500).json({
            success: false,
            error: errorMessage,
            details: error.message
        });
    }
});

// Get user by address
app.get('/api/user/address/:address', async (req, res) => {
    try {
        const { address } = req.params;
        
        if (!ethers.utils.isAddress(address)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid Ethereum address'
            });
        }
        
        const isRegistered = await contract.isUserOfAddressCheck(address);
        
        if (!isRegistered) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }
        
        const userData = await contract.getUserByAddress(address);
        
        res.json({
            success: true,
            user: {
                username: userData[0],
                email: userData[1],
                phone: userData[2],
                address: userData[3],
                createdAt: userData[4].toString()
            }
        });
        
    } catch (error) {
        console.error('Error fetching user:', error.message);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch user data'
        });
    }
});

// Get user by username
app.get('/api/user/username/:username', async (req, res) => {
    try {
        const { username } = req.params;
        
        const userData = await contract.getUserByUsername(username);
        
        res.json({
            success: true,
            user: {
                username: userData[0],
                email: userData[1],
                phone: userData[2],
                address: userData[3],
                createdAt: userData[4].toString()
            }
        });
        
    } catch (error) {
        console.error('Error fetching user:', error.message);
        res.status(404).json({
            success: false,
            error: 'User not found'
        });
    }
});

// Validate credentials
app.post('/api/validate', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                error: 'Username and password are required'
            });
        }
        
        const isValid = await contract.validate(username, password);
        
        if (isValid) {
            const userData = await contract.getUserByUsername(username);
            
            res.json({
                success: true,
                valid: true,
                user: {
                    username: userData[0],
                    email: userData[1],
                    phone: userData[2],
                    address: userData[3],
                    createdAt: userData[4].toString()
                }
            });
        } else {
            res.json({
                success: true,
                valid: false,
                message: 'Invalid credentials'
            });
        }
        
    } catch (error) {
        console.error('Validation error:', error.message);
        res.status(500).json({
            success: false,
            error: 'Validation failed'
        });
    }
});

// Get total users
app.get('/api/stats', async (req, res) => {
    try {
        const totalUsers = await contract.getTotalUsers();
        const blockNumber = await provider.getBlockNumber();
        
        res.json({
            success: true,
            stats: {
                totalUsers: totalUsers.toString(),
                blockNumber: blockNumber,
                contractAddress: process.env.CONTRACT_ADDRESS
            }
        });
        
    } catch (error) {
        console.error('Error fetching stats:', error.message);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch statistics'
        });
    }
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

// Initialize blockchain and start server
initializeBlockchain();

app.listen(PORT, () => {
    console.log('========================================');
    console.log('🚀 DAuth Backend Server');
    console.log('========================================');
    console.log(`📡 Server running on http://localhost:${PORT}`);
    console.log(`🌐 API available at http://localhost:${PORT}/api`);
    console.log(`🔗 Blockchain: ${process.env.GANACHE_URL}`);
    console.log('========================================');
});
