// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract SplitChain {
    struct Group {
        uint256 id;
        string name;
        address creator;
        bool active;
        uint256 createdAt;
    }

    struct Expense {
        uint256 id;
        string title;
        uint256 amount;
        address paidBy;
        uint256 timestamp;
        uint8 splitType; // 0 = equal, 1 = exact
    }

    struct Settlement {
        address from;
        address to;
        uint256 amount;
        uint256 timestamp;
    }

    uint256 public groupCount;

    mapping(uint256 => Group) public groups;
    mapping(uint256 => address[]) private groupMembers;
    mapping(uint256 => mapping(address => bool)) public isMember;
    mapping(address => uint256[]) private userGroups;

    // Positive = should receive. Negative = owes.
    mapping(uint256 => mapping(address => int256)) private balances;

    mapping(uint256 => Expense[]) private groupExpenses;
    mapping(uint256 => Settlement[]) private groupSettlements;

    event GroupCreated(uint256 indexed groupId, string name, address indexed creator);
    event MemberAdded(uint256 indexed groupId, address indexed member);
    event ExpenseAdded(
        uint256 indexed groupId,
        uint256 indexed expenseId,
        string title,
        uint256 amount,
        address indexed paidBy,
        uint8 splitType
    );
    event DebtSettled(
        uint256 indexed groupId,
        address indexed from,
        address indexed to,
        uint256 amount
    );
    event GroupClosed(uint256 indexed groupId);

    modifier validGroup(uint256 groupId) {
        require(groupId > 0 && groupId <= groupCount, "Invalid group");
        _;
    }

    modifier onlyMember(uint256 groupId) {
        require(isMember[groupId][msg.sender], "Not a group member");
        _;
    }

    modifier onlyCreator(uint256 groupId) {
        require(groups[groupId].creator == msg.sender, "Only creator");
        _;
    }

    modifier groupActive(uint256 groupId) {
        require(groups[groupId].active, "Group is closed");
        _;
    }

    function createGroup(string calldata name) external returns (uint256) {
        require(bytes(name).length > 0, "Name required");

        groupCount += 1;

        groups[groupCount] = Group({
            id: groupCount,
            name: name,
            creator: msg.sender,
            active: true,
            createdAt: block.timestamp
        });

        groupMembers[groupCount].push(msg.sender);
        isMember[groupCount][msg.sender] = true;
        userGroups[msg.sender].push(groupCount);

        emit GroupCreated(groupCount, name, msg.sender);
        emit MemberAdded(groupCount, msg.sender);

        return groupCount;
    }

    function addMember(uint256 groupId, address member)
        external
        validGroup(groupId)
        onlyCreator(groupId)
        groupActive(groupId)
    {
        require(member != address(0), "Invalid address");
        require(!isMember[groupId][member], "Already a member");

        isMember[groupId][member] = true;
        groupMembers[groupId].push(member);
        userGroups[member].push(groupId);

        emit MemberAdded(groupId, member);
    }

    function addEqualExpense(
        uint256 groupId,
        string calldata title,
        uint256 amount,
        address paidBy,
        address[] calldata participants
    )
        external
        validGroup(groupId)
        onlyMember(groupId)
        groupActive(groupId)
    {
        require(bytes(title).length > 0, "Title required");
        require(amount > 0, "Amount must be > 0");
        require(isMember[groupId][paidBy], "Payer is not a member");
        require(participants.length > 0, "Participants required");

        _validateParticipants(groupId, participants);
        _applyEqualSplit(groupId, amount, paidBy, participants);
        _storeExpense(groupId, title, amount, paidBy, 0);
    }

    function addExactExpense(
        uint256 groupId,
        string calldata title,
        uint256 amount,
        address paidBy,
        address[] calldata participants,
        uint256[] calldata shares
    )
        external
        validGroup(groupId)
        onlyMember(groupId)
        groupActive(groupId)
    {
        require(bytes(title).length > 0, "Title required");
        require(amount > 0, "Amount must be > 0");
        require(isMember[groupId][paidBy], "Payer is not a member");
        require(participants.length > 0, "Participants required");
        require(participants.length == shares.length, "Length mismatch");

        _validateParticipants(groupId, participants);
        _validateExactShares(amount, shares);
        _applyExactSplit(groupId, amount, paidBy, participants, shares);
        _storeExpense(groupId, title, amount, paidBy, 1);
    }

    function settleDebt(uint256 groupId, address creditor)
        external
        payable
        validGroup(groupId)
        onlyMember(groupId)
        groupActive(groupId)
    {
        require(isMember[groupId][creditor], "Creditor is not a member");
        require(creditor != msg.sender, "Cannot pay yourself");
        require(msg.value > 0, "Payment must be > 0");

        int256 debtorBalance = balances[groupId][msg.sender];
        int256 creditorBalance = balances[groupId][creditor];

        require(debtorBalance < 0, "You do not owe money");
        require(creditorBalance > 0, "Creditor is not owed money");

        uint256 debtorOwes = uint256(-debtorBalance);
        uint256 creditorIsOwed = uint256(creditorBalance);

        require(msg.value <= debtorOwes, "Payment exceeds your debt");
        require(msg.value <= creditorIsOwed, "Payment exceeds creditor balance");

        // Checks-effects-interactions
        balances[groupId][msg.sender] += int256(msg.value);
        balances[groupId][creditor] -= int256(msg.value);

        groupSettlements[groupId].push(
            Settlement({
                from: msg.sender,
                to: creditor,
                amount: msg.value,
                timestamp: block.timestamp
            })
        );

        (bool success, ) = payable(creditor).call{value: msg.value}("");
        require(success, "Transfer failed");

        emit DebtSettled(groupId, msg.sender, creditor, msg.value);
    }

    function closeGroup(uint256 groupId)
        external
        validGroup(groupId)
        onlyCreator(groupId)
        groupActive(groupId)
    {
        address[] memory members = groupMembers[groupId];

        for (uint256 i = 0; i < members.length; i++) {
            require(balances[groupId][members[i]] == 0, "Unsettled balances remain");
        }

        groups[groupId].active = false;
        emit GroupClosed(groupId);
    }

    function getGroupMembers(uint256 groupId)
        external
        view
        validGroup(groupId)
        returns (address[] memory)
    {
        return groupMembers[groupId];
    }

    function getUserGroups(address user) external view returns (uint256[] memory) {
        return userGroups[user];
    }

    function getBalance(uint256 groupId, address user)
        external
        view
        validGroup(groupId)
        returns (int256)
    {
        return balances[groupId][user];
    }

    function getExpenses(uint256 groupId)
        external
        view
        validGroup(groupId)
        returns (Expense[] memory)
    {
        return groupExpenses[groupId];
    }

    function getSettlements(uint256 groupId)
        external
        view
        validGroup(groupId)
        returns (Settlement[] memory)
    {
        return groupSettlements[groupId];
    }

    function _applyEqualSplit(
        uint256 groupId,
        uint256 amount,
        address paidBy,
        address[] calldata participants
    ) private {
        balances[groupId][paidBy] += int256(amount);

        uint256 participantCount = participants.length;
        uint256 baseShare = amount / participantCount;
        uint256 remainder = amount % participantCount;

        for (uint256 i = 0; i < participantCount; i++) {
            uint256 share = baseShare;
            if (i < remainder) {
                share += 1;
            }
            balances[groupId][participants[i]] -= int256(share);
        }
    }

    function _validateExactShares(
        uint256 amount,
        uint256[] calldata shares
    ) private pure {
        uint256 totalShares;

        for (uint256 i = 0; i < shares.length; i++) {
            require(shares[i] > 0, "Share must be > 0");
            totalShares += shares[i];
        }

        require(totalShares == amount, "Shares must equal amount");
    }

    function _applyExactSplit(
        uint256 groupId,
        uint256 amount,
        address paidBy,
        address[] calldata participants,
        uint256[] calldata shares
    ) private {
        balances[groupId][paidBy] += int256(amount);

        for (uint256 i = 0; i < participants.length; i++) {
            balances[groupId][participants[i]] -= int256(shares[i]);
        }
    }

    function _storeExpense(
        uint256 groupId,
        string calldata title,
        uint256 amount,
        address paidBy,
        uint8 splitType
    ) private {
        uint256 expenseId = groupExpenses[groupId].length;

        groupExpenses[groupId].push(
            Expense({
                id: expenseId,
                title: title,
                amount: amount,
                paidBy: paidBy,
                timestamp: block.timestamp,
                splitType: splitType
            })
        );

        emit ExpenseAdded(
            groupId,
            expenseId,
            title,
            amount,
            paidBy,
            splitType
        );
    }

    function _validateParticipants(uint256 groupId, address[] calldata participants)
        private
        view
    {
        for (uint256 i = 0; i < participants.length; i++) {
            require(isMember[groupId][participants[i]], "Participant is not a member");
            require(participants[i] != address(0), "Invalid participant");

            for (uint256 j = i + 1; j < participants.length; j++) {
                require(participants[i] != participants[j], "Duplicate participant");
            }
        }
    }
}
