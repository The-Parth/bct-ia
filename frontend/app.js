// DAuth Application
let provider;
let signer;
let contract;
let userAccount;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Give MetaMask time to inject
    setTimeout(() => {
        checkWalletConnection();
        setupEventListeners();
    }, 100);
});

// Setup Event Listeners
function setupEventListeners() {
    document.getElementById('connectWalletBtn').addEventListener('click', connectWallet);
    document.getElementById('registerSubmitBtn').addEventListener('click', registerUser);
    document.getElementById('walletLoginBtn').addEventListener('click', loginWithWallet);
    document.getElementById('loginForm').addEventListener('submit', loginWithCredentials);
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // Auto-fill address in register form when modal opens
    const registerModal = document.getElementById('registerModal');
    registerModal.addEventListener('show.bs.modal', function() {
        if (userAccount) {
            document.getElementById('regAddress').value = userAccount;
        }
    });
}

// Check if wallet is already connected
async function checkWalletConnection() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            if (accounts.length > 0) {
                await initializeProvider(accounts[0]);
            }
        } catch (error) {
            console.error('Error checking wallet connection:', error);
        }
    }
}

// Connect Wallet
async function connectWallet() {
    // Check for ethereum provider (MetaMask)
    if (typeof window.ethereum === 'undefined') {
        showAlert('walletStatus', 'Please install MetaMask extension and reload the page!', 'danger');
        // Open MetaMask download page
        window.open('https://metamask.io/download/', '_blank');
        return;
    }
    
    // Check if MetaMask is locked
    if (!window.ethereum.isMetaMask) {
        showAlert('walletStatus', 'Please use MetaMask browser extension!', 'danger');
        return;
    }

    try {
        // Request account access
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        // Check and switch to correct network if needed
        await checkAndSwitchNetwork();
        
        await initializeProvider(accounts[0]);
        
    } catch (error) {
        console.error('Error connecting wallet:', error);
        showAlert('walletStatus', 'Failed to connect wallet: ' + error.message, 'danger');
    }
}

// Check and switch network
async function checkAndSwitchNetwork() {
    try {
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        
        if (chainId !== CONFIG.NETWORK.chainId) {
            try {
                await window.ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: CONFIG.NETWORK.chainId }],
                });
            } catch (switchError) {
                // Network not added, add it
                if (switchError.code === 4902) {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [CONFIG.NETWORK],
                    });
                }
            }
        }
    } catch (error) {
        console.error('Network switch error:', error);
    }
}

// Initialize Provider and Contract
async function initializeProvider(account) {
    userAccount = account;
    provider = new ethers.providers.Web3Provider(window.ethereum);
    signer = provider.getSigner();
    contract = new ethers.Contract(CONFIG.CONTRACT_ADDRESS, CONFIG.CONTRACT_ABI, signer);
    
    // Update UI
    document.getElementById('connectWalletBtn').innerHTML = 
        `<i class="bi bi-wallet2"></i> ${account.substring(0, 6)}...${account.substring(38)}`;
    
    showAlert('walletStatus', 
        `Connected: ${account}`, 
        'success');
    
    document.getElementById('authSection').classList.remove('d-none');
    
    // Check if user is already registered
    await checkUserRegistration();
}

// Check if user is registered
async function checkUserRegistration() {
    try {
        const isRegistered = await contract.isUserOfAddressCheck(userAccount);
        
        if (isRegistered) {
            // Auto-login with wallet
            await loginWithWallet();
        }
    } catch (error) {
        console.error('Error checking registration:', error);
    }
}

// Register User
async function registerUser() {
    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const phone = document.getElementById('regPhone').value.trim();
    
    if (!username || !email || !password || !phone) {
        showAlert('registerError', 'Please fill all fields', 'danger');
        return;
    }
    
    if (!userAccount) {
        showAlert('registerError', 'Please connect your wallet first', 'danger');
        return;
    }
    
    try {
        // Show loading
        const submitBtn = document.getElementById('registerSubmitBtn');
        const spinner = document.getElementById('registerSpinner');
        submitBtn.disabled = true;
        spinner.classList.remove('d-none');
        
        // Hash password
        const hashedPassword = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(password));
        
        // Call backend API to register (backend will call contract as owner)
        const response = await fetch(`${CONFIG.API_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                email,
                password: hashedPassword,
                phone,
                address: userAccount
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('registerSuccess', 'Registration successful! You can now login.', 'success');
            document.getElementById('registerError').classList.add('d-none');
            
            // Clear form
            document.getElementById('registerForm').reset();
            
            // Close modal and open login after 2 seconds
            setTimeout(() => {
                bootstrap.Modal.getInstance(document.getElementById('registerModal')).hide();
                const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
                loginModal.show();
            }, 2000);
        } else {
            showAlert('registerError', data.error || 'Registration failed', 'danger');
        }
        
    } catch (error) {
        console.error('Registration error:', error);
        showAlert('registerError', 'Registration failed: ' + error.message, 'danger');
    } finally {
        // Hide loading
        document.getElementById('registerSubmitBtn').disabled = false;
        document.getElementById('registerSpinner').classList.add('d-none');
    }
}

// Login with Wallet
async function loginWithWallet() {
    if (!userAccount) {
        showAlert('loginError', 'Please connect your wallet first', 'danger');
        return;
    }
    
    try {
        // Check if user exists
        const isRegistered = await contract.isUserOfAddressCheck(userAccount);
        
        if (!isRegistered) {
            showAlert('loginError', 'User not registered. Please register first.', 'danger');
            return;
        }
        
        // Get user data from contract
        const userData = await contract.getUserByAddress(userAccount);
        
        showAlert('loginSuccess', 'Login successful!', 'success');
        
        // Close modal and show dashboard
        setTimeout(() => {
            const modal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
            if (modal) modal.hide();
            showUserDashboard(userData);
        }, 1000);
        
    } catch (error) {
        console.error('Login error:', error);
        showAlert('loginError', 'Login failed: ' + error.message, 'danger');
    }
}

// Login with Credentials
async function loginWithCredentials(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (!username || !password) {
        showAlert('loginError', 'Please enter username and password', 'danger');
        return;
    }
    
    try {
        const spinner = document.getElementById('loginSpinner');
        spinner.classList.remove('d-none');
        
        // Hash password
        const hashedPassword = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(password));
        
        // Validate credentials through contract
        const isValid = await contract.validate(username, hashedPassword);
        
        if (isValid) {
            // Get user data
            const userData = await contract.getUserByUsername(username);
            
            showAlert('loginSuccess', 'Login successful!', 'success');
            document.getElementById('loginError').classList.add('d-none');
            
            // Close modal and show dashboard
            setTimeout(() => {
                const modal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
                if (modal) modal.hide();
                showUserDashboard(userData);
            }, 1000);
        } else {
            showAlert('loginError', 'Invalid username or password', 'danger');
        }
        
    } catch (error) {
        console.error('Login error:', error);
        showAlert('loginError', 'Login failed: ' + error.message, 'danger');
    } finally {
        document.getElementById('loginSpinner').classList.add('d-none');
    }
}

// Show User Dashboard
function showUserDashboard(userData) {
    // Hide hero section and show dashboard
    document.querySelector('.hero-section').classList.add('d-none');
    document.getElementById('features').classList.add('d-none');
    document.getElementById('how-it-works').classList.add('d-none');
    document.getElementById('userDashboard').classList.remove('d-none');
    
    // Format user data
    const username = userData[0];
    const email = userData[1];
    const phone = userData[2];
    const address = userData[3];
    const createdAt = new Date(userData[4].toNumber() * 1000).toLocaleString();
    
    // Display user profile
    const profileHTML = `
        <div class="animate-fade-in">
            <h5 class="mb-4"><i class="bi bi-person-badge"></i> Profile Information</h5>
            <div class="profile-item">
                <span class="profile-label"><i class="bi bi-person"></i> Username:</span>
                <span class="profile-value">${username}</span>
            </div>
            <div class="profile-item">
                <span class="profile-label"><i class="bi bi-envelope"></i> Email:</span>
                <span class="profile-value">${email}</span>
            </div>
            <div class="profile-item">
                <span class="profile-label"><i class="bi bi-telephone"></i> Phone:</span>
                <span class="profile-value">${phone}</span>
            </div>
            <div class="profile-item">
                <span class="profile-label"><i class="bi bi-wallet2"></i> Wallet Address:</span>
                <span class="profile-value">${address}</span>
            </div>
            <div class="profile-item">
                <span class="profile-label"><i class="bi bi-calendar"></i> Registered:</span>
                <span class="profile-value">${createdAt}</span>
            </div>
            <div class="alert alert-info mt-4">
                <i class="bi bi-info-circle"></i> Your identity is secured on the blockchain and cannot be tampered with.
            </div>
        </div>
    `;
    
    document.getElementById('userProfile').innerHTML = profileHTML;
}

// Logout
function logout() {
    // Show sections again
    document.querySelector('.hero-section').classList.remove('d-none');
    document.getElementById('features').classList.remove('d-none');
    document.getElementById('how-it-works').classList.remove('d-none');
    document.getElementById('userDashboard').classList.add('d-none');
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Utility: Show Alert
function showAlert(elementId, message, type) {
    const alertElement = document.getElementById(elementId);
    alertElement.textContent = message;
    alertElement.className = `alert alert-${type}`;
    alertElement.classList.remove('d-none');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        alertElement.classList.add('d-none');
    }, 5000);
}

// Listen for account changes
window.addEventListener('load', function() {
    if (typeof window.ethereum !== 'undefined') {
        console.log('✅ MetaMask detected!');
        
        window.ethereum.on('accountsChanged', function (accounts) {
            if (accounts.length > 0) {
                initializeProvider(accounts[0]);
                // Reload if on dashboard
                if (!document.getElementById('userDashboard').classList.contains('d-none')) {
                    logout();
                }
            } else {
                location.reload();
            }
        });
        
        window.ethereum.on('chainChanged', function () {
            location.reload();
        });
    } else {
        console.log('⚠️ MetaMask not detected. Please install MetaMask extension.');
    }
});
