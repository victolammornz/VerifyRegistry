const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FHEVerifyRegistry Contract", function () {
  let verifyRegistry;
  let owner, user1, user2, admin, nonOwner;

  beforeEach(async function () {
    [owner, user1, user2, admin, nonOwner] = await ethers.getSigners();

    const FHEVerifyRegistry = await ethers.getContractFactory("FHEVerifyRegistry");
    verifyRegistry = await FHEVerifyRegistry.deploy();
    await verifyRegistry.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the deployer as the owner", async function () {
      expect(await verifyRegistry.owner()).to.equal(owner.address);
    });

    it("Should initialize with no KYC approvals", async function () {
      expect(await verifyRegistry.isKyc(user1.address)).to.be.false;
      expect(await verifyRegistry.isKyc(user2.address)).to.be.false;
    });
  });

  describe("Owner-Only Functions", function () {
    it("Should allow owner to set KYC status", async function () {
      await verifyRegistry.setCipherKyc(user1.address, true);
      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;
    });

    it("Should prevent non-owner from setting KYC status", async function () {
      await expect(
        verifyRegistry.connect(nonOwner).setCipherKyc(user1.address, true)
      ).to.be.reverted;
    });

    it("Should prevent non-owner from clearing submissions", async function () {
      await expect(
        verifyRegistry.connect(nonOwner).clearCipherSubmission(user1.address)
      ).to.be.reverted;
    });

    it("Should prevent non-owner from making data decryptable", async function () {
      await expect(
        verifyRegistry.connect(nonOwner).makeDecryptable(user1.address)
      ).to.be.reverted;
    });
  });

  describe("KYC Status Management", function () {
    it("Should approve user KYC", async function () {
      await verifyRegistry.setCipherKyc(user1.address, true);

      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;

      const record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(2); // Status.Approved
      expect(record[2]).to.be.true; // isApproved
    });

    it("Should reject user KYC", async function () {
      await verifyRegistry.setCipherKyc(user1.address, false);

      expect(await verifyRegistry.isKyc(user1.address)).to.be.false;

      const record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(3); // Status.Rejected
      expect(record[2]).to.be.false; // isApproved
    });

    it("Should update KYC status from approved to rejected", async function () {
      // First approve
      await verifyRegistry.setCipherKyc(user1.address, true);
      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;

      // Then reject
      await verifyRegistry.setCipherKyc(user1.address, false);
      expect(await verifyRegistry.isKyc(user1.address)).to.be.false;

      const record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(3); // Status.Rejected
    });
  });

  describe("Events", function () {
    it("Should emit SetKyc event on approval", async function () {
      await expect(verifyRegistry.setCipherKyc(user1.address, true))
        .to.emit(verifyRegistry, "SetKyc")
        .withArgs(user1.address, true);
    });

    it("Should emit KycStatusUpdated event on approval", async function () {
      await expect(verifyRegistry.setCipherKyc(user1.address, true))
        .to.emit(verifyRegistry, "KycStatusUpdated")
        .withArgs(user1.address, 2, true); // Status.Approved = 2
    });

    it("Should emit SetKyc event on rejection", async function () {
      await expect(verifyRegistry.setCipherKyc(user1.address, false))
        .to.emit(verifyRegistry, "SetKyc")
        .withArgs(user1.address, false);
    });

    it("Should emit KycStatusUpdated event on rejection", async function () {
      await expect(verifyRegistry.setCipherKyc(user1.address, false))
        .to.emit(verifyRegistry, "KycStatusUpdated")
        .withArgs(user1.address, 3, false); // Status.Rejected = 3
    });
  });

  describe("KYC Record Query", function () {
    it("Should return None status for users without submission", async function () {
      const record = await verifyRegistry.getCipherKycRecord(user1.address);

      expect(record[0]).to.equal(0); // Status.None
      expect(record[1]).to.be.false; // hasSubmission
      expect(record[2]).to.be.false; // isApproved
    });

    it("Should return correct status after approval", async function () {
      await verifyRegistry.setCipherKyc(user1.address, true);

      const record = await verifyRegistry.getCipherKycRecord(user1.address);

      expect(record[0]).to.equal(2); // Status.Approved
      expect(record[2]).to.be.true; // isApproved
    });

    it("Should return correct status after rejection", async function () {
      await verifyRegistry.setCipherKyc(user1.address, false);

      const record = await verifyRegistry.getCipherKycRecord(user1.address);

      expect(record[0]).to.equal(3); // Status.Rejected
      expect(record[2]).to.be.false; // isApproved
    });
  });

  describe("Multiple Users", function () {
    it("Should handle multiple user approvals independently", async function () {
      await verifyRegistry.setCipherKyc(user1.address, true);
      await verifyRegistry.setCipherKyc(user2.address, true);

      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;
      expect(await verifyRegistry.isKyc(user2.address)).to.be.true;
    });

    it("Should handle mixed approvals and rejections", async function () {
      await verifyRegistry.setCipherKyc(user1.address, true);
      await verifyRegistry.setCipherKyc(user2.address, false);

      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;
      expect(await verifyRegistry.isKyc(user2.address)).to.be.false;

      const record1 = await verifyRegistry.getCipherKycRecord(user1.address);
      const record2 = await verifyRegistry.getCipherKycRecord(user2.address);

      expect(record1[0]).to.equal(2); // Approved
      expect(record2[0]).to.equal(3); // Rejected
    });
  });

  describe("Edge Cases", function () {
    it("Should handle zero address correctly", async function () {
      const zeroAddress = ethers.ZeroAddress;
      expect(await verifyRegistry.isKyc(zeroAddress)).to.be.false;

      const record = await verifyRegistry.getCipherKycRecord(zeroAddress);
      expect(record[0]).to.equal(0); // Status.None
    });

    it("Should allow approving the same user multiple times", async function () {
      await verifyRegistry.setCipherKyc(user1.address, true);
      await verifyRegistry.setCipherKyc(user1.address, true);

      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;
    });

    it("Should allow rejecting the same user multiple times", async function () {
      await verifyRegistry.setCipherKyc(user1.address, false);
      await verifyRegistry.setCipherKyc(user1.address, false);

      expect(await verifyRegistry.isKyc(user1.address)).to.be.false;
    });
  });
});
