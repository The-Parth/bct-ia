// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title DAuth - Blockchain Based Decentralized User Identity Verification System
 * @dev Smart contract for decentralized authentication
 * Based on research paper: "Blockchain Based Decentralized User Identity Verification System"
 */
contract DAuth {
    // User structure
    struct User {
        string username;
        string email;
        string password; // Hashed password (Keccak-256)
        string phone;
        address userAddress;
        bool exists;
        uint256 createdAt;
    }

    // Mapping from username to User
    mapping(string => User) public usersList;
    
    // Mapping from address to username
    mapping(address => string) public addressToUsername;
    
    // Mapping to check if address has a user
    mapping(address => bool) public isUserOfAddress;
    
    // Array to keep track of all usernames
    string[] public allUsernames;
    
    // Owner of the contract (admin)
    address public owner;
    
    // Events
    event UserCreated(string username, address indexed userAddress, uint256 timestamp);
    event UserValidated(string username, bool isValid, uint256 timestamp);
    event AddressValidated(address indexed userAddress, bool isValid, uint256 timestamp);
    
    // Modifier to restrict access to owner only
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    // Constructor
    constructor() {
        owner = msg.sender;
    }
    
    /**
     * @dev Create a new user
     * @param _username Username of the user
     * @param _email Email of the user
     * @param _password Hashed password using Keccak-256
     * @param _phone Phone number of the user
     * @param _userAddress Public address from MetaMask
     */
    function createUser(
        string memory _username,
        string memory _email,
        string memory _password,
        string memory _phone,
        address _userAddress
    ) public onlyOwner {
        require(!usersList[_username].exists, "User already exists");
        require(!isUserOfAddress[_userAddress], "Address already registered");
        require(bytes(_username).length > 0, "Username cannot be empty");
        require(_userAddress != address(0), "Invalid address");
        
        // Create user
        usersList[_username] = User({
            username: _username,
            email: _email,
            password: _password,
            phone: _phone,
            userAddress: _userAddress,
            exists: true,
            createdAt: block.timestamp
        });
        
        // Map address to username
        addressToUsername[_userAddress] = _username;
        isUserOfAddress[_userAddress] = true;
        
        // Add to all usernames array
        allUsernames.push(_username);
        
        emit UserCreated(_username, _userAddress, block.timestamp);
    }
    
    /**
     * @dev Validate user credentials (username and password)
     * @param _username Username to validate
     * @param _password Password to validate (should be hashed)
     * @return bool True if credentials are valid, false otherwise
     */
    function validate(string memory _username, string memory _password) 
        external 
        view 
        returns (bool) 
    {
        if (!usersList[_username].exists) {
            return false;
        }
        
        bytes memory b1 = bytes(usersList[_username].password);
        bytes memory b2 = bytes(_password);
        uint256 l1 = b1.length;
        
        if (l1 != b2.length) return false;
        
        for (uint256 i = 0; i < l1; i++) {
            if (b1[i] != b2[i])
                return false;
        }
        
        return true;
    }
    
    /**
     * @dev Check if a user exists for a given address
     * @param _userAddress Address to check
     * @return bool True if user exists for this address
     */
    function isUserOfAddressCheck(address _userAddress) 
        external 
        view 
        returns (bool) 
    {
        return isUserOfAddress[_userAddress];
    }
    
    /**
     * @dev Get user information by username
     * @param _username Username to query
     * @return username The username
     * @return email The email address
     * @return phone The phone number
     * @return userAddress The user's blockchain address
     * @return createdAt Timestamp of user creation
     */
    function getUserByUsername(string memory _username) 
        external 
        view 
        returns (
            string memory username,
            string memory email,
            string memory phone,
            address userAddress,
            uint256 createdAt
        ) 
    {
        require(usersList[_username].exists, "User does not exist");
        User memory user = usersList[_username];
        return (
            user.username,
            user.email,
            user.phone,
            user.userAddress,
            user.createdAt
        );
    }
    
    /**
     * @dev Get user information by address
     * @param _userAddress Address to query
     * @return username The username
     * @return email The email address
     * @return phone The phone number
     * @return userAddress The user's blockchain address
     * @return createdAt Timestamp of user creation
     */
    function getUserByAddress(address _userAddress) 
        external 
        view 
        returns (
            string memory username,
            string memory email,
            string memory phone,
            address userAddress,
            uint256 createdAt
        ) 
    {
        require(isUserOfAddress[_userAddress], "No user for this address");
        string memory uname = addressToUsername[_userAddress];
        User memory user = usersList[uname];
        return (
            user.username,
            user.email,
            user.phone,
            user.userAddress,
            user.createdAt
        );
    }
    
    /**
     * @dev Get total number of users
     * @return uint256 Total number of registered users
     */
    function getTotalUsers() external view returns (uint256) {
        return allUsernames.length;
    }
    
    /**
     * @dev Get username by address
     * @param _userAddress Address to query
     * @return string Username associated with the address
     */
    function getUsernameByAddress(address _userAddress) 
        external 
        view 
        returns (string memory) 
    {
        require(isUserOfAddress[_userAddress], "No user for this address");
        return addressToUsername[_userAddress];
    }
    
    /**
     * @dev Transfer ownership of the contract
     * @param _newOwner Address of the new owner
     */
    function transferOwnership(address _newOwner) external onlyOwner {
        require(_newOwner != address(0), "Invalid new owner address");
        owner = _newOwner;
    }
}
