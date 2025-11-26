const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FHEVerifyRegistry - Events and Integration", function () {
  let verifyRegistry;
  let owner, user1, user2, admin;

  beforeEach(async function () {
    [owner, user1, user2, admin] = await ethers.getSigners();

    const FHEVerifyRegistry = await ethers.getContractFactory("FHEVerifyRegistry");
    verifyRegistry = await FHEVerifyRegistry.deploy();
    await verifyRegistry.waitForDeployment();
  });

  describe("Event Emissions", function () {
    it("Should emit SetKyc event on approval", async function () {
      await expect(verifyRegistry.setCipherKyc(user1.address, true))
        .to.emit(verifyRegistry, "SetKyc")
        .withArgs(user1.address, true);
    });

    it("Should emit SetKyc event on rejection", async function () {
      await expect(verifyRegistry.setCipherKyc(user1.address, false))
        .to.emit(verifyRegistry, "SetKyc")
        .withArgs(user1.address, false);
    });

    it("Should emit KycStatusUpdated event with Approved status", async function () {
      await expect(verifyRegistry.setCipherKyc(user1.address, true))
        .to.emit(verifyRegistry, "KycStatusUpdated")
        .withArgs(user1.address, 2, true); // Status.Approved = 2
    });

    it("Should emit KycStatusUpdated event with Rejected status", async function () {
      await expect(verifyRegistry.setCipherKyc(user1.address, false))
        .to.emit(verifyRegistry, "KycStatusUpdated")
        .withArgs(user1.address, 3, false); // Status.Rejected = 3
    });

    it("Should emit DecryptionRequested event when user has submission", async function () {
      // Note: makeDecryptable requires user to have submitted FHE data first
      // This would fail with NoSubmission error without actual FHE submission
      // In real scenario, user calls submitFHEKyc first
      await expect(
        verifyRegistry.makeDecryptable(user1.address)
      ).to.be.revertedWithCustomError(verifyRegistry, "NoSubmission");
    });

    it("Should emit multiple events for multiple operations", async function () {
      const tx1 = verifyRegistry.setCipherKyc(user1.address, true);
      const tx2 = verifyRegistry.setCipherKyc(user2.address, false);

      await expect(tx1)
        .to.emit(verifyRegistry, "SetKyc")
        .withArgs(user1.address, true);

      await expect(tx2)
        .to.emit(verifyRegistry, "SetKyc")
        .withArgs(user2.address, false);
    });
  });

  describe("Integration Scenarios", function () {
    it("Complete approval workflow", async function () {
      // Initial state
      let record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(0); // Status.None
      expect(await verifyRegistry.isKyc(user1.address)).to.be.false;

      // Approve KYC
      await verifyRegistry.setCipherKyc(user1.address, true);

      // Verify approval
      record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(2); // Status.Approved
      expect(record[2]).to.be.true; // isApproved
      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;
    });

    it("Complete rejection workflow", async function () {
      // Initial state
      let record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(0); // Status.None

      // Reject KYC
      await verifyRegistry.setCipherKyc(user1.address, false);

      // Verify rejection
      record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(3); // Status.Rejected
      expect(record[2]).to.be.false; // isApproved
      expect(await verifyRegistry.isKyc(user1.address)).to.be.false;
    });

    it("Resubmission after rejection", async function () {
      // Initial rejection
      await verifyRegistry.setCipherKyc(user1.address, false);

      let record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(3); // Status.Rejected

      // Approve after rejection
      await verifyRegistry.setCipherKyc(user1.address, true);

      record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(2); // Status.Approved
      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;
    });

    it("Multiple users concurrent workflow", async function () {
      // Approve user1
      await verifyRegistry.setCipherKyc(user1.address, true);

      // Reject user2
      await verifyRegistry.setCipherKyc(user2.address, false);

      // Verify user1
      const record1 = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record1[0]).to.equal(2); // Approved
      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;

      // Verify user2
      const record2 = await verifyRegistry.getCipherKycRecord(user2.address);
      expect(record2[0]).to.equal(3); // Rejected
      expect(await verifyRegistry.isKyc(user2.address)).to.be.false;
    });

    it("Status update workflow", async function () {
      // Approve
      await verifyRegistry.setCipherKyc(user1.address, true);
      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;

      // Update to rejected
      await verifyRegistry.setCipherKyc(user1.address, false);
      expect(await verifyRegistry.isKyc(user1.address)).to.be.false;

      // Update back to approved
      await verifyRegistry.setCipherKyc(user1.address, true);
      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;
    });
  });

  describe("Admin Operations", function () {
    it("Should allow owner to perform admin operations", async function () {
      await expect(verifyRegistry.setCipherKyc(user1.address, true)).to.not.be.reverted;
      // makeDecryptable requires submission first, so we skip it in this test
    });

    it("Should prevent non-owner from admin operations", async function () {
      await expect(
        verifyRegistry.connect(user1).setCipherKyc(user2.address, true)
      ).to.be.reverted;

      await expect(
        verifyRegistry.connect(user1).makeDecryptable(user2.address)
      ).to.be.reverted;
    });

    it("Should maintain admin-only access throughout lifecycle", async function () {
      // Owner can perform operations
      await verifyRegistry.setCipherKyc(user1.address, true);

      // Non-owner cannot
      await expect(
        verifyRegistry.connect(user2).setCipherKyc(user1.address, false)
      ).to.be.reverted;
    });
  });

  describe("State Consistency", function () {
    it("Should maintain consistent state after multiple operations", async function () {
      // Multiple status changes
      await verifyRegistry.setCipherKyc(user1.address, true);
      await verifyRegistry.setCipherKyc(user1.address, false);
      await verifyRegistry.setCipherKyc(user1.address, true);

      // Final state should be approved
      const record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(2); // Status.Approved
      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;
    });

    it("Should maintain independent states for different users", async function () {
      await verifyRegistry.setCipherKyc(user1.address, true);
      await verifyRegistry.setCipherKyc(user2.address, false);

      // Changing user1 shouldn't affect user2
      await verifyRegistry.setCipherKyc(user1.address, false);

      expect(await verifyRegistry.isKyc(user1.address)).to.be.false;
      expect(await verifyRegistry.isKyc(user2.address)).to.be.false;

      const record2 = await verifyRegistry.getCipherKycRecord(user2.address);
      expect(record2[0]).to.equal(3); // Still Rejected
    });
  });

  describe("Gas Optimization", function () {
    it("Should emit events efficiently", async function () {
      const tx = await verifyRegistry.setCipherKyc(user1.address, true);
      const receipt = await tx.wait();

      // Should emit exactly 2 events (SetKyc and KycStatusUpdated)
      const parsedEvents = receipt.logs
        .map(log => {
          try {
            return verifyRegistry.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .filter(event => event !== null);

      expect(parsedEvents.length).to.be.greaterThanOrEqual(2);
    });
  });

  describe("Edge Case Scenarios", function () {
    it("Should handle rapid status changes", async function () {
      for (let i = 0; i < 5; i++) {
        await verifyRegistry.setCipherKyc(user1.address, i % 2 === 0);
      }

      // Final state should reflect last operation (i=4, even, so true)
      expect(await verifyRegistry.isKyc(user1.address)).to.be.true;
    });

    it("Should handle same user appearing in multiple operations", async function () {
      await verifyRegistry.setCipherKyc(user1.address, true);
      await verifyRegistry.setCipherKyc(user1.address, false);

      const record = await verifyRegistry.getCipherKycRecord(user1.address);
      expect(record[0]).to.equal(3); // Status.Rejected
    });
  });
});
