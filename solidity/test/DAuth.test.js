const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DAuth Contract", function () {
  let dauth;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    // Get signers
    [owner, addr1, addr2] = await ethers.getSigners();

    // Deploy contract
    const DAuth = await ethers.getContractFactory("DAuth");
    dauth = await DAuth.deploy();
    await dauth.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await dauth.owner()).to.equal(owner.address);
    });

    it("Should start with zero users", async function () {
      expect(await dauth.getTotalUsers()).to.equal(0);
    });
  });

  describe("User Creation", function () {
    it("Should create a new user", async function () {
      const username = "testuser";
      const email = "test@example.com";
      const password = ethers.keccak256(ethers.toUtf8Bytes("password123"));
      const phone = "+1234567890";

      await expect(
        dauth.createUser(username, email, password, phone, addr1.address)
      ).to.emit(dauth, "UserCreated");

      expect(await dauth.isUserOfAddressCheck(addr1.address)).to.equal(true);
      expect(await dauth.getTotalUsers()).to.equal(1);
    });

    it("Should fail if non-owner tries to create user", async function () {
      const username = "testuser";
      const email = "test@example.com";
      const password = ethers.keccak256(ethers.toUtf8Bytes("password123"));
      const phone = "+1234567890";

      await expect(
        dauth.connect(addr1).createUser(username, email, password, phone, addr2.address)
      ).to.be.revertedWith("Only owner can call this function");
    });

    it("Should fail if user already exists", async function () {
      const username = "testuser";
      const email = "test@example.com";
      const password = ethers.keccak256(ethers.toUtf8Bytes("password123"));
      const phone = "+1234567890";

      await dauth.createUser(username, email, password, phone, addr1.address);

      await expect(
        dauth.createUser(username, email, password, phone, addr2.address)
      ).to.be.revertedWith("User already exists");
    });

    it("Should fail if address already registered", async function () {
      const password = ethers.keccak256(ethers.toUtf8Bytes("password123"));
      
      await dauth.createUser("user1", "user1@example.com", password, "+1111111111", addr1.address);

      await expect(
        dauth.createUser("user2", "user2@example.com", password, "+2222222222", addr1.address)
      ).to.be.revertedWith("Address already registered");
    });
  });

  describe("User Validation", function () {
    beforeEach(async function () {
      const username = "testuser";
      const email = "test@example.com";
      const password = ethers.keccak256(ethers.toUtf8Bytes("password123"));
      const phone = "+1234567890";

      await dauth.createUser(username, email, password, phone, addr1.address);
    });

    it("Should validate correct credentials", async function () {
      const password = ethers.keccak256(ethers.toUtf8Bytes("password123"));
      expect(await dauth.validate("testuser", password)).to.equal(true);
    });

    it("Should reject incorrect password", async function () {
      const wrongPassword = ethers.keccak256(ethers.toUtf8Bytes("wrongpassword"));
      expect(await dauth.validate("testuser", wrongPassword)).to.equal(false);
    });

    it("Should reject non-existent user", async function () {
      const password = ethers.keccak256(ethers.toUtf8Bytes("password123"));
      expect(await dauth.validate("nonexistent", password)).to.equal(false);
    });
  });

  describe("User Queries", function () {
    beforeEach(async function () {
      const password = ethers.keccak256(ethers.toUtf8Bytes("password123"));
      await dauth.createUser("user1", "user1@example.com", password, "+1111111111", addr1.address);
      await dauth.createUser("user2", "user2@example.com", password, "+2222222222", addr2.address);
    });

    it("Should get user by username", async function () {
      const userInfo = await dauth.getUserByUsername("user1");
      expect(userInfo[0]).to.equal("user1");
      expect(userInfo[1]).to.equal("user1@example.com");
      expect(userInfo[3]).to.equal(addr1.address);
    });

    it("Should get user by address", async function () {
      const userInfo = await dauth.getUserByAddress(addr1.address);
      expect(userInfo[0]).to.equal("user1");
      expect(userInfo[3]).to.equal(addr1.address);
    });

    it("Should get username by address", async function () {
      expect(await dauth.getUsernameByAddress(addr1.address)).to.equal("user1");
    });

    it("Should return correct total users", async function () {
      expect(await dauth.getTotalUsers()).to.equal(2);
    });
  });

  describe("Ownership", function () {
    it("Should transfer ownership", async function () {
      await dauth.transferOwnership(addr1.address);
      expect(await dauth.owner()).to.equal(addr1.address);
    });

    it("Should fail if non-owner tries to transfer ownership", async function () {
      await expect(
        dauth.connect(addr1).transferOwnership(addr2.address)
      ).to.be.revertedWith("Only owner can call this function");
    });
  });
});
