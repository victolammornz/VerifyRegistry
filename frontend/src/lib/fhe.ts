import { VERIFY_REGISTRY_ADDRESS } from "@/constants/contracts";
import { bytesToHex, getAddress } from "viem";
import type { Address } from "viem";

declare global {
  interface Window {
    RelayerSDK?: any;
    relayerSDK?: any;
    ethereum?: any;
    okxwallet?: any;
  }
}

let fheInstance: any = null;

/**
 * Get SDK from window (loaded via static script tag in HTML)
 */
const getSDK = () => {
  if (typeof window === "undefined") {
    throw new Error("FHE SDK requires a browser environment");
  }
  const sdk = window.RelayerSDK || window.relayerSDK;
  if (!sdk) {
    throw new Error("Relayer SDK not loaded. Ensure the CDN script tag is present in index.html");
  }
  return sdk;
};

/**
 * Initialize FHE instance (singleton pattern)
 */
export const initializeFHE = async (provider?: any) => {
  if (fheInstance) return fheInstance;

  if (typeof window === "undefined") {
    throw new Error("FHE SDK requires a browser environment");
  }

  const ethereumProvider =
    provider || window.ethereum || window.okxwallet?.provider || window.okxwallet;

  if (!ethereumProvider) {
    throw new Error("No wallet provider detected. Connect a wallet first.");
  }

  const sdk = getSDK();
  const { initSDK, createInstance, SepoliaConfig } = sdk;
  await initSDK();
  const config = { ...SepoliaConfig, network: ethereumProvider };
  fheInstance = await createInstance(config);
  return fheInstance;
};

/**
 * Get instance or initialize if needed
 */
const getInstance = async (provider?: any) => {
  if (fheInstance) return fheInstance;
  return initializeFHE(provider);
};

/**
 * Get FHE instance if it exists
 */
export const getFHEInstance = (): any => {
  return fheInstance;
};

/**
 * Check if FHE SDK is ready
 */
export const isFheReady = (): boolean => {
  return fheInstance !== null;
};

/**
 * Check if FHE SDK is available (CDN loaded)
 */
export const isFheAvailable = (): boolean => {
  if (typeof window === "undefined") return false;
  return !!(window.RelayerSDK || window.relayerSDK);
};

/**
 * Reset FHE instance (useful for wallet changes)
 */
export const resetFHEInstance = () => {
  fheInstance = null;
};

/**
 * Convert string to bigint for euint256 encryption
 * The string is encoded as UTF-8 bytes, then converted to a big-endian bigint
 * @param data - String data to convert (max 31 bytes)
 * @returns bigint representation of the string
 */
function stringToBigInt(data: string): bigint {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(data);

  if (bytes.length > 31) {
    throw new Error(`Data too large. Maximum 31 bytes allowed, got ${bytes.length}`);
  }

  // Convert bytes to bigint (little-endian to match decoding)
  let value = 0n;
  for (let i = bytes.length - 1; i >= 0; i--) {
    value = (value << 8n) | BigInt(bytes[i]);
  }

  return value;
}

/**
 * Encrypt KYC data as euint256
 * @param kycData - The KYC data string (JSON)
 * @param userAddress - The user's wallet address
 * @param provider - Optional provider
 * @returns Encrypted handle and proof
 */
export async function encryptKycData(
  kycData: string,
  userAddress: Address,
  provider?: any
): Promise<{
  encryptedHandle: `0x${string}`;
  proof: `0x${string}`;
}> {
  if (!VERIFY_REGISTRY_ADDRESS) {
    throw new Error("Contract address not configured");
  }

  const instance = await getInstance(provider);
  const contractAddr = getAddress(VERIFY_REGISTRY_ADDRESS);
  const userAddr = getAddress(userAddress);

  // Convert string to bigint for euint256 (max 31 bytes)
  const kycValue = stringToBigInt(kycData);

  // Create encrypted input for euint256
  const input = instance.createEncryptedInput(contractAddr, userAddr);
  input.add256(kycValue);

  const { handles, inputProof } = await input.encrypt();

  return {
    encryptedHandle: bytesToHex(handles[0]) as `0x${string}`,
    proof: bytesToHex(inputProof) as `0x${string}`
  };
}

/**
 * Format KYC data object as compact JSON string
 */
export function formatKycData(data: {
  name: string;
  dateOfBirth: string;
  nationality: string;
  documentType: string;
  documentNumber: string;
  expiryDate: string;
}): string {
  // Create compact format to fit within 31 bytes limit
  // Format: "N:name|D:dob|C:country|T:type|I:id|E:exp"
  const compact = [
    data.name.substring(0, 10),
    data.dateOfBirth,
    data.nationality.substring(0, 2).toUpperCase(),
    data.documentType.charAt(0).toUpperCase(),
    data.documentNumber.substring(0, 6),
  ].join("|");

  return compact;
}

/**
 * Decrypt publicly available handles using the relayer SDK
 * Used by admin to view submitted KYC data
 */
export async function publicDecryptHandles(
  handles: `0x${string}`[],
  provider?: any
): Promise<{
  values: (number | bigint | boolean)[];
  abiEncoded: `0x${string}`;
  proof: `0x${string}`;
}> {
  if (handles.length === 0) {
    throw new Error("No handles provided for public decryption");
  }

  const instance = await getInstance(provider);
  const result = await instance.publicDecrypt(handles);

  const normalized: Record<string, number | bigint | boolean> = {};
  Object.entries(result.clearValues || {}).forEach(([handle, value]) => {
    const key = handle.toLowerCase();
    normalized[key] = typeof value === "bigint" ? value : (value as number | boolean);
  });

  const values = handles.map((handle) => normalized[handle.toLowerCase()] ?? 0);

  return {
    values,
    abiEncoded: result.abiEncodedClearValues as `0x${string}`,
    proof: result.decryptionProof as `0x${string}`
  };
}

/**
 * Decode decrypted euint256 back to string
 */
export function decodeKycData(value: bigint): string {
  const bytes = new Uint8Array(31);
  let remaining = value;

  for (let i = 0; i < 31; i++) {
    bytes[i] = Number(remaining & 0xffn);
    remaining = remaining >> 8n;
  }

  // Find the end of the string (first null byte)
  let endIndex = bytes.findIndex((b) => b === 0);
  if (endIndex === -1) endIndex = 31;

  const decoder = new TextDecoder();
  return decoder.decode(bytes.slice(0, endIndex));
}
