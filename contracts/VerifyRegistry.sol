// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";
import "@fhevm/solidity/config/ZamaConfig.sol";

/// @title FHE-Enabled Verify Registry (v0.9 Compatible)
/// @notice Privacy-preserving KYC verification using Zama FHE encryption
/// @dev Uses fhEVM 0.9.x - self-relaying decryption model
contract FHEVerifyRegistry is ZamaEthereumConfig {
    address public owner;
    mapping(address => bool) public isKyc;
    mapping(address => Status) private _status;
    mapping(address => euint256) private _encryptedSubmissions;
    mapping(address => bool) private _hasSubmission;

    enum Status {
        None,
        Pending,
        Approved,
        Rejected
    }

    event SetKyc(address indexed user, bool allowed);
    event KycSubmitted(address indexed user);
    event KycStatusUpdated(address indexed user, Status status, bool allowed);
    event SubmissionCleared(address indexed user);
    event DecryptionRequested(address indexed user, bytes32 encryptedHandle);

    error NotOwner();
    error InvalidPayload();
    error NoSubmission();

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    /// @notice Submit encrypted KYC data using FHE
    /// @param encryptedKyc The encrypted KYC data from client (as euint256)
    /// @param inputProof The proof for the encrypted input
    function submitFHEKyc(externalEuint256 encryptedKyc, bytes calldata inputProof) external {
        // Convert external encrypted input to internal euint256 FHE type
        euint256 kycData = FHE.fromExternal(encryptedKyc, inputProof);

        // Store the encrypted data
        _encryptedSubmissions[msg.sender] = kycData;
        _hasSubmission[msg.sender] = true;
        _status[msg.sender] = Status.Pending;

        // Grant permission for owner to access this encrypted data (for off-chain verification)
        FHE.allow(kycData, owner);
        FHE.allowThis(kycData);

        emit KycSubmitted(msg.sender);
        emit KycStatusUpdated(msg.sender, Status.Pending, false);
    }

    /// @notice Admin function to approve or reject KYC
    /// @dev Admin verifies KYC data off-chain, then approves/rejects on-chain
    /// @param user The user address to update
    /// @param allowed Whether to approve (true) or reject (false)
    function setCipherKyc(address user, bool allowed) external onlyOwner {
        isKyc[user] = allowed;
        _status[user] = allowed ? Status.Approved : Status.Rejected;

        emit SetKyc(user, allowed);
        emit KycStatusUpdated(user, _status[user], allowed);
    }

    /// @notice Clear a user's encrypted submission
    /// @param user The user address to clear
    function clearCipherSubmission(address user) external onlyOwner {
        if (!_hasSubmission[user]) revert NoSubmission();

        // Reset to zero (can't delete encrypted types)
        _encryptedSubmissions[user] = FHE.asEuint256(0);
        _hasSubmission[user] = false;

        if (!isKyc[user]) {
            _status[user] = Status.None;
            emit KycStatusUpdated(user, Status.None, false);
        }

        emit SubmissionCleared(user);
    }

    /// @notice Get user's KYC status and approval state
    /// @param user The user address to query
    /// @return status The current status (None, Pending, Approved, Rejected)
    /// @return hasActiveSubmission Whether user has submitted encrypted data
    /// @return allowed Whether user is KYC approved
    function getCipherKycRecord(address user)
        external
        view
        returns (Status status, bool hasActiveSubmission, bool allowed)
    {
        return (_status[user], _hasSubmission[user], isKyc[user]);
    }

    /// @notice Check if user has submitted encrypted data
    /// @param user The user address
    /// @return Whether user has active submission
    function hasSubmission(address user) external view returns (bool) {
        return _hasSubmission[user];
    }

    /// @notice Get the encrypted KYC data for a user (for off-chain decryption only)
    /// @dev This returns the encrypted handle - decryption must be done off-chain
    /// @param user The user address
    /// @return The encrypted KYC data handle
    function getEncryptedSubmission(address user) external view onlyOwner returns (euint256) {
        if (!_hasSubmission[user]) revert NoSubmission();
        return _encryptedSubmissions[user];
    }

    /// @notice Get the encrypted handle as bytes32 for off-chain decryption
    /// @dev Use this to get the handle for relayer-sdk publicDecrypt
    /// @param user The user address
    /// @return The encrypted handle as bytes32
    function getEncryptedHandle(address user) external view onlyOwner returns (bytes32) {
        if (!_hasSubmission[user]) revert NoSubmission();
        return FHE.toBytes32(_encryptedSubmissions[user]);
    }

    /// @notice Mark encrypted data as publicly decryptable for self-relaying (v0.9)
    /// @dev Call this before off-chain decryption via relayer-sdk
    /// @param user The user whose data should be marked for decryption
    function makeDecryptable(address user) external onlyOwner {
        if (!_hasSubmission[user]) revert NoSubmission();
        euint256 encryptedData = _encryptedSubmissions[user];

        // Mark as publicly decryptable for self-relaying decryption
        FHE.makePubliclyDecryptable(encryptedData);

        emit DecryptionRequested(user, FHE.toBytes32(encryptedData));
    }

    /// @notice Verify and approve KYC with decryption proof (v0.9 self-relaying)
    /// @dev Verifies the decryption proof from relayer-sdk and approves the user
    /// @param user The user to approve
    /// @param abiEncodedCleartext The ABI-encoded decrypted KYC data
    /// @param decryptionProof The proof from relayer-sdk publicDecrypt
    function approveWithProof(
        address user,
        bytes calldata abiEncodedCleartext,
        bytes calldata decryptionProof
    ) external onlyOwner {
        if (!_hasSubmission[user]) revert NoSubmission();

        // Build handles list with single handle
        bytes32[] memory handlesList = new bytes32[](1);
        handlesList[0] = FHE.toBytes32(_encryptedSubmissions[user]);

        // Verify the decryption signature using v0.9 checkSignatures
        // This will revert if verification fails
        FHE.checkSignatures(handlesList, abiEncodedCleartext, decryptionProof);

        // Approve the user
        isKyc[user] = true;
        _status[user] = Status.Approved;

        emit SetKyc(user, true);
        emit KycStatusUpdated(user, Status.Approved, true);
    }

    /// @notice Verify decryption proof without approving (v0.9)
    /// @dev Use this to verify decrypted data before taking action
    /// @param user The user whose data was decrypted
    /// @param abiEncodedCleartext The ABI-encoded decrypted value
    /// @param decryptionProof The proof from relayer-sdk
    function verifyDecryption(
        address user,
        bytes calldata abiEncodedCleartext,
        bytes calldata decryptionProof
    ) external onlyOwner {
        if (!_hasSubmission[user]) revert NoSubmission();

        // Build handles list with single handle
        bytes32[] memory handlesList = new bytes32[](1);
        handlesList[0] = FHE.toBytes32(_encryptedSubmissions[user]);

        // Verify the decryption signature - reverts if invalid
        FHE.checkSignatures(handlesList, abiEncodedCleartext, decryptionProof);
    }
}
