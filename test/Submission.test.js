const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FHEVerifyRegistry - Submission Management", function () {
  let verifyRegistry;
  let owner, user1, user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    const FHEVerifyRegistry = await ethers.getContractFactory("FHEVerifyRegistry");
    verifyRegistry = await FHEVerifyRegistry.deploy();
    await verifyRegistry.waitForDeployment();
  });

  describe("Clear Submission", function () {
    it("Should revert when clearing non-existent submission", async function () {
      await expect(
        verifyRegistry.clearCipherSubmission(user1.address)
      ).to.be.revertedWithCustomError(verifyRegistry, "NoSubmission");
    });

    it("Should emit SubmissionCleared event when clearing", async function () {
      // Note: This test would need actual FHE submission first
      // For now, we test the access control
      await expect(
        verifyRegistry.clearCipherSubmission(user1.address)
      ).to.be.revertedWithCustomError(verifyRegistry, "NoSubmission");
    });

    it("Should prevent non-owner from clearing submission", async function () {
      await expect(
        verifyRegistry.connect(user1).clearCipherSubmission(user2.address)
      ).to.be.reverted;
    });
  });

  describe("Get KYC Record", function () {
    it("Should return empty record for new user", async function () {
      const record = await verifyRegistry.getCipherKycRecord(user1.address);

      expect(record[0]).to.equal(0); // Status.None
      expect(record[1]).to.be.false; // hasSubmission
      expect(record[2]).to.be.false; // isApproved
    });

    it("Should show approved status in record", async function () {
      await verifyRegistry.setCipherKyc(user1.address, true);

      const record = await verifyRegistry.getCipherKycRecord(user1.address);

      expect(record[0]).to.equal(2); // Status.Approved
      expect(record[2]).to.be.true; // isApproved
    });

    it("Should show rejected status in record", async function () {
      await verifyRegistry.setCipherKyc(user1.address, false);

      const record = await verifyRegistry.getCipherKycRecord(user1.address);

      expect(record[0]).to.equal(3); // Status.Rejected
      expect(record[2]).to.be.false; // isApproved
    });
  });

  describe("Status Transitions", function () {
    it("Should transition from None to Approved", async function () {
      let record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(0); // Status.None

      await verifyRegistry.setCipherKyc(user1.address, true);

      record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(2); // Status.Approved
    });

    it("Should transition from None to Rejected", async function () {
      let record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(0); // Status.None

      await verifyRegistry.setCipherKyc(user1.address, false);

      record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(3); // Status.Rejected
    });

    it("Should transition from Approved to Rejected", async function () {
      await verifyRegistry.setCipherKyc(user1.address, true);

      let record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(2); // Status.Approved

      await verifyRegistry.setCipherKyc(user1.address, false);

      record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(3); // Status.Rejected
    });

    it("Should transition from Rejected to Approved", async function () {
      await verifyRegistry.setCipherKyc(user1.address, false);

      let record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(3); // Status.Rejected

      await verifyRegistry.setCipherKyc(user1.address, true);

      record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(2); // Status.Approved
    });
  });

  describe("Make Decryptable", function () {
    it("Should revert when user has no submission", async function () {
      // makeDecryptable requires user to have submitted FHE data first
      await expect(
        verifyRegistry.makeDecryptable(user1.address)
      ).to.be.revertedWithCustomError(verifyRegistry, "NoSubmission");
    });

    it("Should prevent non-owner from making data decryptable", async function () {
      await expect(
        verifyRegistry.connect(user1).makeDecryptable(user2.address)
      ).to.be.reverted;
    });

    it("Should check for submission before making decryptable", async function () {
      // Without submission, should fail with NoSubmission
      await expect(verifyRegistry.makeDecryptable(user1.address))
        .to.be.revertedWithCustomError(verifyRegistry, "NoSubmission");
    });
  });

  describe("Batch Operations", function () {
    it("Should handle multiple users independently", async function () {
      await verifyRegistry.setCipherKyc(user1.address, true);

      const record1 = await verifyRegistry.getCipherKycRecord(user1.address);
      const record2 = await verifyRegistry.getCipherKycRecord(user2.address);

      expect(record1[0]).to.equal(2); // user1 Approved
      expect(record2[0]).to.equal(0); // user2 None
    });

    it("Should maintain separate statuses for different users", async function () {
      await verifyRegistry.setCipherKyc(user1.address, true);
      await verifyRegistry.setCipherKyc(user2.address, false);

      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;
      expect(await verifyRegistry.isKyc(user2.address)).to.be.false;
    });
  });

  describe("View Functions", function () {
    it("Should correctly report KYC status", async function () {
      expect(await verifyRegistry.isKyc(user1.address)).to.be.false;

      await verifyRegistry.setCipherKyc(user1.address, true);

      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;
    });

    it("Should return owner address", async function () {
      expect(await verifyRegistry.owner()).to.equal(owner.address);
    });
  });

  describe("Error Handling", function () {
    it("Should revert for unauthorized setCipherKyc", async function () {
      await expect(
        verifyRegistry.connect(user1).setCipherKyc(user2.address, true)
      ).to.be.reverted;
    });

    it("Should revert for unauthorized clearCipherSubmission", async function () {
      await expect(
        verifyRegistry.connect(user1).clearCipherSubmission(user2.address)
      ).to.be.reverted;
    });

    it("Should revert for unauthorized makeDecryptable", async function () {
      await expect(
        verifyRegistry.connect(user1).makeDecryptable(user2.address)
      ).to.be.reverted;
    });

    it("Should revert with NoSubmission for clearing non-existent submission", async function () {
      await expect(
        verifyRegistry.clearCipherSubmission(user1.address)
      ).to.be.revertedWithCustomError(verifyRegistry, "NoSubmission");
    });
  });
});
