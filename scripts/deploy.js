const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying SplitChain with:");
  console.log(deployer.address);

  const SplitChain = await hre.ethers.getContractFactory("SplitChain");
  const splitChain = await SplitChain.deploy();
  await splitChain.waitForDeployment();

  const address = await splitChain.getAddress();
  const network = await hre.ethers.provider.getNetwork();

  console.log("");
  console.log("SplitChain deployed to:");
  console.log(address);
  console.log("Chain ID:", network.chainId.toString());

  // Automatically sync the frontend with the latest deployment.
  const deploymentPath = path.join(
    __dirname,
    "..",
    "frontend",
    "src",
    "deployment.json"
  );

  fs.writeFileSync(
    deploymentPath,
    JSON.stringify(
      {
        address,
        chainId: network.chainId.toString(),
      },
      null,
      2
    )
  );

  console.log("");
  console.log("Updated frontend/src/deployment.json automatically.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
