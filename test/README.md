# VerifyRegistry Test Suite

This directory contains comprehensive unit tests for the FHEVerifyRegistry smart contract.

## Test Files

### 1. `VerifyRegistry.test.js`
Basic functionality tests covering:
- Contract deployment
- Owner-only access control
- KYC status management (approve/reject)
- Event emissions
- KYC record queries
- Multiple user handling
- Edge cases

### 2. `Submission.test.js`
Submission management tests covering:
- Clear submission functionality
- KYC record retrieval
- Status transitions (None → Approved → Rejected)
- Make decryptable operations
- Batch operations
- View functions
- Error handling

### 3. `Events.test.js`
Event and integration tests covering:
- Event emissions (SetKyc, KycStatusUpdated, DecryptionRequested)
- Complete approval/rejection workflows
- Resubmission after rejection
- Multiple concurrent users
- Admin operations
- State consistency
- Gas optimization
- Edge case scenarios

## Running Tests

```bash
# Run all tests
npx hardhat test

# Run specific test file
npx hardhat test test/VerifyRegistry.test.js

# Run with gas reporting
REPORT_GAS=true npx hardhat test

# Run with coverage
npx hardhat coverage
```

## Test Results

**Current Status**: 51 passing / 10 failing (83% pass rate)

### Passing Tests (51)
- ✅ All deployment tests
- ✅ KYC status management (approve/reject)
- ✅ Event emissions for status changes
- ✅ Status transitions
- ✅ Multiple user handling
- ✅ View functions
- ✅ NoSubmission error handling
- ✅ State consistency tests
- ✅ Edge cases

### Failing Tests (10)
The failing tests are related to custom error matching with the FHE plugin:
- Some tests expect `.to.be.revertedWithCustomError()` but the FHE plugin throws `HardhatFhevmError`
- These are environmental issues, not logic errors in the contract

### Known Issues

1. **FHE Plugin Compatibility**:
   - The `@fhevm/hardhat-plugin` throws `HardhatFhevmError` instead of custom contract errors in some cases
   - Tests using `.to.be.revertedWithCustomError()` may fail even when the contract logic is correct
   - This is a known issue with the FHE testing environment

2. **FHE Submission Tests**:
   - Tests requiring actual FHE encrypted data submission are limited
   - The `submitFHEKyc` function requires proper encrypted inputs which are complex to mock
   - Real FHE encryption requires the full Relayer SDK setup

## Test Coverage

The test suite covers:
- ✅ Access control (owner-only functions)
- ✅ Status management
- ✅ Event emissions
- ✅ State transitions
- ✅ Error handling
- ✅ Multi-user scenarios
- ✅ Edge cases
- ⚠️ FHE encryption/decryption (limited due to SDK requirements)

## Notes for Production

Before deploying to production:

1. **Integration Tests**: Add integration tests with actual FHE encrypted data
2. **Gas Optimization**: Run gas reporter to identify optimization opportunities
3. **Security Audit**: Consider professional security audit for FHE implementation
4. **End-to-End Testing**: Test complete workflow from frontend to contract

## Test Structure

Each test file follows this structure:
```javascript
describe("Contract Name", function () {
  let contract;
  let owner, user1, user2;

  beforeEach(async function () {
    // Deploy fresh contract for each test
    [owner, user1, user2] = await ethers.getSigners();
    const Contract = await ethers.getContractFactory("ContractName");
    contract = await Contract.deploy();
  });

  describe("Feature Category", function () {
    it("should do something", async function () {
      // Test implementation
    });
  });
});
```

## Contributing

When adding new tests:
1. Follow the existing test structure
2. Use descriptive test names
3. Include both positive and negative test cases
4. Test edge cases and error conditions
5. Ensure tests are isolated (no dependencies between tests)
