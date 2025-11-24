// VerifyRegistry contract configuration
const DEPLOYED_ADDRESS = "0x469a04e9060Fe4a3a578Feb88a44470c2F963D51" as const;
const envAddress = (import.meta as any).env?.VITE_VERIFY_REGISTRY_ADDRESS as `0x${string}` | undefined;
export const VERIFY_REGISTRY_ADDRESS =
  envAddress && envAddress.startsWith("0x")
    ? envAddress
    : (DEPLOYED_ADDRESS as `0x${string}`);

// Contract ABI - Updated for fhEVM v0.9
export const VERIFY_REGISTRY_ABI = [
  {
    inputs: [],
    stateMutability: "nonpayable",
    type: "constructor"
  },
  {
    inputs: [],
    name: "InvalidKMSSignatures",
    type: "error"
  },
  {
    inputs: [],
    name: "InvalidPayload",
    type: "error"
  },
  {
    inputs: [],
    name: "NoSubmission",
    type: "error"
  },
  {
    inputs: [],
    name: "NotOwner",
    type: "error"
  },
  {
    inputs: [],
    name: "ZamaProtocolUnsupported",
    type: "error"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "user",
        type: "address"
      },
      {
        indexed: false,
        internalType: "bytes32",
        name: "encryptedHandle",
        type: "bytes32"
      }
    ],
    name: "DecryptionRequested",
    type: "event"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "user",
        type: "address"
      },
      {
        indexed: false,
        internalType: "uint8",
        name: "status",
        type: "uint8"
      },
      {
        indexed: false,
        internalType: "bool",
        name: "allowed",
        type: "bool"
      }
    ],
    name: "KycStatusUpdated",
    type: "event"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "user",
        type: "address"
      }
    ],
    name: "KycSubmitted",
    type: "event"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: false,
        internalType: "bytes32[]",
        name: "handlesList",
        type: "bytes32[]"
      },
      {
        indexed: false,
        internalType: "bytes",
        name: "abiEncodedCleartexts",
        type: "bytes"
      }
    ],
    name: "PublicDecryptionVerified",
    type: "event"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "user",
        type: "address"
      },
      {
        indexed: false,
        internalType: "bool",
        name: "allowed",
        type: "bool"
      }
    ],
    name: "SetKyc",
    type: "event"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "user",
        type: "address"
      }
    ],
    name: "SubmissionCleared",
    type: "event"
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "user",
        type: "address"
      },
      {
        internalType: "bytes",
        name: "abiEncodedCleartext",
        type: "bytes"
      },
      {
        internalType: "bytes",
        name: "decryptionProof",
        type: "bytes"
      }
    ],
    name: "approveWithProof",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "user",
        type: "address"
      }
    ],
    name: "clearCipherSubmission",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [],
    name: "confidentialProtocolId",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "user",
        type: "address"
      }
    ],
    name: "getCipherKycRecord",
    outputs: [
      {
        internalType: "uint8",
        name: "status",
        type: "uint8"
      },
      {
        internalType: "bool",
        name: "hasActiveSubmission",
        type: "bool"
      },
      {
        internalType: "bool",
        name: "allowed",
        type: "bool"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "user",
        type: "address"
      }
    ],
    name: "getEncryptedHandle",
    outputs: [
      {
        internalType: "bytes32",
        name: "",
        type: "bytes32"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "user",
        type: "address"
      }
    ],
    name: "getEncryptedSubmission",
    outputs: [
      {
        internalType: "bytes32",
        name: "",
        type: "bytes32"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "user",
        type: "address"
      }
    ],
    name: "hasSubmission",
    outputs: [
      {
        internalType: "bool",
        name: "",
        type: "bool"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "",
        type: "address"
      }
    ],
    name: "isKyc",
    outputs: [
      {
        internalType: "bool",
        name: "",
        type: "bool"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "user",
        type: "address"
      }
    ],
    name: "makeDecryptable",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [],
    name: "owner",
    outputs: [
      {
        internalType: "address",
        name: "",
        type: "address"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "user",
        type: "address"
      },
      {
        internalType: "bool",
        name: "allowed",
        type: "bool"
      }
    ],
    name: "setCipherKyc",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "bytes32",
        name: "encryptedKyc",
        type: "bytes32"
      },
      {
        internalType: "bytes",
        name: "inputProof",
        type: "bytes"
      }
    ],
    name: "submitFHEKyc",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "user",
        type: "address"
      },
      {
        internalType: "bytes",
        name: "abiEncodedCleartext",
        type: "bytes"
      },
      {
        internalType: "bytes",
        name: "decryptionProof",
        type: "bytes"
      }
    ],
    name: "verifyDecryption",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  }
] as const;

// KYC Status enum matching contract
export const KycStatus = {
  None: 0,
  Pending: 1,
  Approved: 2,
  Rejected: 3,
} as const;

export type KycStatus = (typeof KycStatus)[keyof typeof KycStatus];

export const STATUS_LABELS: Record<KycStatus, string> = {
  [KycStatus.None]: "No Submission",
  [KycStatus.Pending]: "Pending Review",
  [KycStatus.Approved]: "Approved",
  [KycStatus.Rejected]: "Rejected",
};

export const STATUS_COLORS: Record<KycStatus, string> = {
  [KycStatus.None]: "neutral",
  [KycStatus.Pending]: "warning",
  [KycStatus.Approved]: "success",
  [KycStatus.Rejected]: "error",
};
