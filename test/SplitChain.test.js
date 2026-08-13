const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SplitChain", function () {
  async function deployFixture() {
    const [alice, bob, charlie] = await ethers.getSigners();

    const SplitChain = await ethers.getContractFactory("SplitChain");
    const contract = await SplitChain.deploy();
    await contract.waitForDeployment();

    return { contract, alice, bob, charlie };
  }

  async function createThreeMemberGroup() {
    const fixture = await deployFixture();
    const { contract, alice, bob, charlie } = fixture;

    await contract.connect(alice).createGroup("Phuket Trip");
    await contract.connect(alice).addMember(1, bob.address);
    await contract.connect(alice).addMember(1, charlie.address);

    return fixture;
  }

  it("creates a group and adds the creator as a member", async function () {
    const { contract, alice } = await deployFixture();

    await contract.connect(alice).createGroup("Phuket Trip");

    const group = await contract.groups(1);
    const members = await contract.getGroupMembers(1);

    expect(group.name).to.equal("Phuket Trip");
    expect(group.creator).to.equal(alice.address);
    expect(group.active).to.equal(true);
    expect(members).to.deep.equal([alice.address]);
  });

  it("allows only the creator to add members", async function () {
    const { contract, alice, bob, charlie } = await deployFixture();

    await contract.connect(alice).createGroup("Trip");

    await expect(
      contract.connect(bob).addMember(1, charlie.address)
    ).to.be.revertedWith("Only creator");
  });

  it("splits an equal expense correctly", async function () {
    const { contract, alice, bob, charlie } = await createThreeMemberGroup();

    const amount = ethers.parseEther("0.009");

    await contract.connect(alice).addEqualExpense(
      1,
      "Hotel",
      amount,
      alice.address,
      [alice.address, bob.address, charlie.address]
    );

    expect(await contract.getBalance(1, alice.address)).to.equal(
      ethers.parseEther("0.006")
    );
    expect(await contract.getBalance(1, bob.address)).to.equal(
      -ethers.parseEther("0.003")
    );
    expect(await contract.getBalance(1, charlie.address)).to.equal(
      -ethers.parseEther("0.003")
    );
  });

  it("lets a debtor settle a creditor", async function () {
    const { contract, alice, bob, charlie } = await createThreeMemberGroup();

    await contract.connect(alice).addEqualExpense(
      1,
      "Hotel",
      ethers.parseEther("0.009"),
      alice.address,
      [alice.address, bob.address, charlie.address]
    );

    await contract.connect(bob).settleDebt(1, alice.address, {
      value: ethers.parseEther("0.003"),
    });

    expect(await contract.getBalance(1, bob.address)).to.equal(0n);
    expect(await contract.getBalance(1, alice.address)).to.equal(
      ethers.parseEther("0.003")
    );

    const settlements = await contract.getSettlements(1);
    expect(settlements.length).to.equal(1);
    expect(settlements[0].from).to.equal(bob.address);
    expect(settlements[0].to).to.equal(alice.address);
  });

  it("prevents closing a group while balances remain unsettled", async function () {
    const { contract, alice, bob, charlie } = await createThreeMemberGroup();

    await contract.connect(alice).addEqualExpense(
      1,
      "Hotel",
      ethers.parseEther("0.009"),
      alice.address,
      [alice.address, bob.address, charlie.address]
    );

    await expect(
      contract.connect(alice).closeGroup(1)
    ).to.be.revertedWith("Unsettled balances remain");
  });

  it("closes the group after all balances reach zero", async function () {
    const { contract, alice, bob, charlie } = await createThreeMemberGroup();

    await contract.connect(alice).addEqualExpense(
      1,
      "Hotel",
      ethers.parseEther("0.009"),
      alice.address,
      [alice.address, bob.address, charlie.address]
    );

    await contract.connect(bob).settleDebt(1, alice.address, {
      value: ethers.parseEther("0.003"),
    });

    await contract.connect(charlie).settleDebt(1, alice.address, {
      value: ethers.parseEther("0.003"),
    });

    await contract.connect(alice).closeGroup(1);

    const group = await contract.groups(1);
    expect(group.active).to.equal(false);
  });
});
