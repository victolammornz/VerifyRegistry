const { ethers } = require("hardhat");

/**
 * ⚠️ NOTE: This test script is for the OLD bytes32-based contract.
 *
 * The current FHE-enabled contract (FHEVerifyRegistry) requires:
 * 1. Zama fhEVM network environment
 * 2. FHE SDK for client-side encryption
 * 3. Gateway infrastructure for decryption
 *
 * This script is kept for reference. For FHE testing:
 * - Deploy to Zama testnet
 * - Use the frontend application for end-to-end testing
 * - FHE encryption happens client-side in the browser
 */

async function main() {
  console.log("🧪 Testing CipherVerifyRegistry Admin Functions...\n");
  console.log("⚠️  WARNING: This test is for legacy bytes32 contract, not FHE version\n");

  // Get contract address from command line or use placeholder
  const contractAddress = process.env.CONTRACT_ADDRESS || "0x00000000000000000000000000000000VERIFY";

  const [admin, user1, user2] = await ethers.getSigners();
  console.log("Admin:", admin.address);
  console.log("User 1:", user1.address);
  console.log("User 2:", user2.address, "\n");

  const CipherVerifyRegistry = await ethers.getContractFactory("CipherVerifyRegistry");
  const registry = CipherVerifyRegistry.attach(contractAddress);

  console.log("Connected to contract:", contractAddress);
  const owner = await registry.owner();
  console.log("Contract owner:", owner, "\n");

  // Test 1: User submits KYC
  console.log("📤 Test 1: User 1 submits encrypted KYC payload...");
  const payload1 = ethers.hexlify(ethers.randomBytes(32));
  console.log("Payload:", payload1);

  const tx1 = await registry.connect(user1).submitCipherKyc(payload1);
  await tx1.wait();
  console.log("✅ Submission successful! TX:", tx1.hash);

  // Check status
  const record1 = await registry.getCipherKycRecord(user1.address);
  console.log("Status:", record1[0], "Payload:", record1[1], "isKyc:", record1[2], "\n");

  // Test 2: Admin approves user
  console.log("✅ Test 2: Admin approves User 1...");
  const tx2 = await registry.connect(admin).setCipherKyc(user1.address, true);
  await tx2.wait();
  console.log("✅ Approval successful! TX:", tx2.hash);

  // Check if approved
  const isKyc = await registry.isKyc(user1.address);
  console.log("User 1 isKyc:", isKyc, "\n");

  // Test 3: User 2 submits and gets rejected
  console.log("📤 Test 3: User 2 submits encrypted KYC payload...");
  const payload2 = ethers.hexlify(ethers.randomBytes(32));
  const tx3 = await registry.connect(user2).submitCipherKyc(payload2);
  await tx3.wait();
  console.log("✅ Submission successful!");

  console.log("❌ Test 4: Admin rejects User 2...");
  const tx4 = await registry.connect(admin).setCipherKyc(user2.address, false);
  await tx4.wait();
  console.log("✅ Rejection successful! TX:", tx4.hash);

  const record2 = await registry.getCipherKycRecord(user2.address);
  console.log("User 2 status:", record2[0], "isKyc:", record2[2], "\n");

  // Test 5: Clear submission
  console.log("🗑️  Test 5: Admin clears User 2's submission...");
  const tx5 = await registry.connect(admin).clearCipherSubmission(user2.address);
  await tx5.wait();
  console.log("✅ Clear successful! TX:", tx5.hash);

  const record3 = await registry.getCipherKycRecord(user2.address);
  console.log("User 2 after clear - Status:", record3[0], "Payload:", record3[1], "\n");

  console.log("✅ All tests completed successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
