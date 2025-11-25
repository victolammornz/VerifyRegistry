const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying FHEVerifyRegistry contract...\n");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");

  // Deploy contract
  const FHEVerifyRegistry = await ethers.getContractFactory("FHEVerifyRegistry");
  const registry = await FHEVerifyRegistry.deploy();
  await registry.waitForDeployment();

  const address = await registry.getAddress();
  console.log("✅ FHEVerifyRegistry deployed to:", address);

  // Get owner
  const owner = await registry.owner();
  console.log("Contract owner:", owner);

  console.log("\n📝 Deployment Summary:");
  console.log("====================");
  console.log(`Contract Address: ${address}`);
  console.log(`Owner: ${owner}`);
  console.log(`Network: ${network.name}`);
  console.log(`Chain ID: ${(await ethers.provider.getNetwork()).chainId}`);

  console.log("\n📋 Next Steps:");
  console.log("====================");
  console.log("1. Update frontend/src/constants/contracts.ts with the contract address:");
  console.log(`   export const VERIFY_REGISTRY_ADDRESS = "${address}" as \`0x\${string}\`;`);
  console.log("\n2. Verify contract on Etherscan (if on testnet/mainnet):");
  console.log(`   npx hardhat verify --network ${network.name} ${address}`);
  console.log("\n3. Test admin functions:");
  console.log(`   npx hardhat run scripts/test-admin.js --network ${network.name}`);

  return address;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
