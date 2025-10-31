# DAuth Frontend & Backend

Complete implementation of the DAuth Decentralized Authentication System.

## 📁 Project Structure

```
block/
├── frontend/
│   ├── index.html          # Main HTML file
│   ├── styles.css          # Custom styles
│   ├── app.js              # Frontend logic
│   └── config.js           # Configuration
├── backend/
│   ├── server.js           # Express server
│   ├── package.json        # Dependencies
│   └── .env                # Environment variables
└── solidity/
    └── [Smart contracts]
```

## 🚀 Quick Start

### 1. Start Ganache

```bash
cd solidity
start-ganache.bat
```

### 2. Start Backend Server

```bash
cd backend
npm install
npm start
```

The backend will run on `http://localhost:3000`

### 3. Start Frontend

Open `frontend/index.html` in your browser or use a local server:

**Option A: Using Live Server (VS Code Extension)**
- Right-click on `index.html` → Open with Live Server

**Option B: Using Python**
```bash
cd frontend
python -m http.server 5500
```

**Option C: Using Node.js http-server**
```bash
cd frontend
npx http-server -p 5500
```

Then open `http://localhost:5500`

## 🔧 Configuration

### Frontend Configuration (`frontend/config.js`)

Update the following:
- `CONTRACT_ADDRESS`: Your deployed contract address
- `API_URL`: Backend server URL (default: `http://localhost:3000/api`)

### Backend Configuration (`backend/.env`)

Update the following:
- `CONTRACT_ADDRESS`: Your deployed contract address
- `OWNER_PRIVATE_KEY`: Private key of the contract owner
- `GANACHE_URL`: Ganache RPC URL (default: `http://127.0.0.1:7545`)

## 📖 Usage Guide

### Step 1: Connect Wallet

1. Open the frontend in your browser
2. Click "Connect Wallet" button
3. Approve MetaMask connection
4. MetaMask will switch to Ganache network (if not already)

### Step 2: Register

1. Click "Register" button
2. Fill in the registration form:
   - Username
   - Email
   - Password (will be hashed with Keccak-256)
   - Phone number
   - Wallet address (auto-filled)
3. Click "Register"
4. Wait for blockchain confirmation

### Step 3: Login

**Option A: Wallet Login**
1. Click "Login" button
2. Go to "Wallet Login" tab
3. Click "Login with Wallet"
4. Automatically authenticated if registered

**Option B: Username/Password Login**
1. Click "Login" button
2. Go to "Username/Password" tab
3. Enter your username and password
4. Click "Login"

### Step 4: View Dashboard

After successful login, you'll see your user dashboard with:
- Username
- Email
- Phone
- Wallet Address
- Registration timestamp

## 🌐 API Endpoints

### Health Check
```
GET /api/health
```
Returns server and blockchain status.

### Register User
```
POST /api/register
Body: {
  username: string,
  email: string,
  password: string (hashed),
  phone: string,
  address: string
}
```

### Get User by Address
```
GET /api/user/address/:address
```

### Get User by Username
```
GET /api/user/username/:username
```

### Validate Credentials
```
POST /api/validate
Body: {
  username: string,
  password: string (hashed)
}
```

### Get Statistics
```
GET /api/stats
```

## 🔐 Security Features

1. **Password Hashing**: All passwords are hashed using Keccak-256 before storage
2. **Owner-Only Registration**: Only the contract owner can create users (via backend)
3. **Blockchain Verification**: All authentications are verified on-chain
4. **MetaMask Integration**: Secure wallet-based authentication
5. **CORS Protection**: Backend has CORS configured for security

## 🎨 Features

### Frontend
- ✅ Modern Bootstrap 5 UI
- ✅ Responsive design
- ✅ MetaMask integration
- ✅ Real-time blockchain interaction
- ✅ Two login methods (wallet & credentials)
- ✅ User dashboard
- ✅ Auto-network switching

### Backend
- ✅ RESTful API
- ✅ Express.js server
- ✅ Ethers.js blockchain integration
- ✅ Error handling
- ✅ Transaction confirmation
- ✅ CORS support
- ✅ Health monitoring

## 🐛 Troubleshooting

### "MetaMask not detected"
- Install MetaMask browser extension
- Refresh the page

### "Network error"
- Ensure Ganache is running on port 7545
- Check if contract is deployed
- Verify `CONTRACT_ADDRESS` in config files

### "Registration failed - Not authorized"
- Verify `OWNER_PRIVATE_KEY` in backend `.env`
- Ensure it matches the contract deployer's key

### "Connection refused on backend"
- Make sure backend server is running
- Check if port 3000 is available
- Verify `API_URL` in frontend config

### "User already exists"
- Username is already taken
- Try a different username
- Or login with existing credentials

## 📊 Testing Flow

1. **Start Ganache** → Blockchain running ✅
2. **Deploy Contract** → Contract deployed ✅
3. **Start Backend** → API server running ✅
4. **Open Frontend** → UI loaded ✅
5. **Connect Wallet** → MetaMask connected ✅
6. **Register User** → Transaction confirmed ✅
7. **Login** → Authentication successful ✅
8. **View Dashboard** → User data displayed ✅

## 🔄 Development Workflow

### Frontend Development
1. Edit HTML/CSS/JS files
2. Refresh browser to see changes
3. Check console for errors

### Backend Development
1. Install nodemon: `npm install -g nodemon`
2. Run with: `npm run dev`
3. Server auto-restarts on file changes

## 📝 Notes

- All blockchain data persists in Ganache
- Backend acts as a bridge between frontend and blockchain
- Only the contract owner (backend) can create users
- Users can login with wallet (passwordless) or credentials
- All authentication is verified on-chain

## 🎯 Next Steps

1. Add user profile editing
2. Implement password reset functionality
3. Add multi-signature support
4. Create admin dashboard
5. Deploy to testnet
6. Add more authentication methods

## 📞 Support

For issues or questions:
1. Check Ganache is running
2. Verify all configuration files
3. Check browser console for errors
4. Review backend logs

---

**Built with ❤️ for Web 3.0**
