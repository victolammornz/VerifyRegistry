import { useAccount, useReadContract, useWriteContract, useWatchContractEvent, useWaitForTransactionReceipt } from 'wagmi';
import { VERIFY_REGISTRY_ADDRESS, VERIFY_REGISTRY_ABI, KycStatus } from '@/constants/contracts';
import { useCallback, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { publicDecryptHandles, decodeKycData } from '@/lib/fhe';
import { txPending, txSuccess, txError } from '@/lib/txToast';

/**
 * Get connected account information
 */
export function useVerifyAccount() {
  const { address, isConnected, chain } = useAccount();
  return { address, isConnected, chain };
}

/**
 * Check if current user is the contract owner (admin)
 */
export function useIsAdmin() {
  const { address } = useAccount();

  const { data: owner } = useReadContract({
    address: VERIFY_REGISTRY_ADDRESS,
    abi: VERIFY_REGISTRY_ABI,
    functionName: 'owner',
  });

  const isAdmin = owner && address && owner.toLowerCase() === address.toLowerCase();

  return { isAdmin, owner };
}

/**
 * Get KYC record for a user
 */
export function useUserKycRecord(userAddress?: `0x${string}`) {
  const { data, isLoading, refetch } = useReadContract({
    address: VERIFY_REGISTRY_ADDRESS,
    abi: VERIFY_REGISTRY_ABI,
    functionName: 'getCipherKycRecord',
    args: userAddress ? [userAddress] : undefined,
    query: {
      enabled: !!userAddress,
    },
  });

  const record = data ? {
    status: Number(data[0]) as KycStatus,
    hasSubmission: data[1],
    isApproved: data[2],
  } : null;

  return { record, isLoading, refetch };
}

/**
 * Submit encrypted KYC data (v0.9 compatible)
 */
export function useSubmitKyc() {
  const { writeContractAsync, isPending, isSuccess, error } = useWriteContract();
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { isLoading: isConfirming, isSuccess: isConfirmed, isError: isTxError } = useWaitForTransactionReceipt({
    hash: txHash,
    confirmations: 1,
  });

  // Handle transaction confirmation status
  useEffect(() => {
    if (!txHash) return;

    if (isConfirmed) {
      txSuccess(txHash, 'KYC submitted successfully!');
    } else if (isTxError) {
      txError(txHash, 'KYC submission failed on-chain');
    }
  }, [txHash, isConfirmed, isTxError]);

  const submitKyc = useCallback(async (encryptedHandle: `0x${string}`, proof: `0x${string}`) => {
    try {
      const hash = await writeContractAsync({
        address: VERIFY_REGISTRY_ADDRESS,
        abi: VERIFY_REGISTRY_ABI,
        functionName: 'submitFHEKyc',
        args: [encryptedHandle, proof],
      });

      setTxHash(hash);
      txPending(hash, 'Submitting KYC data...');
      return hash;
    } catch (err: any) {
      console.error('Submit KYC error:', err);
      txError(null, err?.shortMessage || 'Failed to submit KYC');
      throw err;
    }
  }, [writeContractAsync]);

  return { submitKyc, isPending, isConfirming, isConfirmed, isSuccess, error, txHash };
}

/**
 * Admin: Approve or reject KYC (setCipherKyc)
 */
export function useSetKycStatus() {
  const { writeContractAsync, isPending } = useWriteContract();
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { isLoading: isConfirming, isSuccess: isConfirmed, isError: isTxError } = useWaitForTransactionReceipt({
    hash: txHash,
    confirmations: 1,
  });

  useEffect(() => {
    if (!txHash) return;

    if (isConfirmed) {
      txSuccess(txHash, 'KYC status updated successfully!');
    } else if (isTxError) {
      txError(txHash, 'Status update failed on-chain');
    }
  }, [txHash, isConfirmed, isTxError]);

  const setKycStatus = useCallback(async (userAddress: `0x${string}`, approved: boolean) => {
    try {
      const hash = await writeContractAsync({
        address: VERIFY_REGISTRY_ADDRESS,
        abi: VERIFY_REGISTRY_ABI,
        functionName: 'setCipherKyc',
        args: [userAddress, approved],
      });

      setTxHash(hash);
      txPending(hash, approved ? 'Approving user...' : 'Rejecting user...');
      return hash;
    } catch (err: any) {
      console.error('Set KYC status error:', err);
      txError(null, err?.shortMessage || 'Failed to update status');
      throw err;
    }
  }, [writeContractAsync]);

  return { setKycStatus, isPending, isConfirming, isConfirmed, txHash };
}

/**
 * Admin: Clear user submission
 */
export function useClearSubmission() {
  const { writeContractAsync, isPending } = useWriteContract();
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { isLoading: isConfirming, isSuccess: isConfirmed, isError: isTxError } = useWaitForTransactionReceipt({
    hash: txHash,
    confirmations: 1,
  });

  useEffect(() => {
    if (!txHash) return;

    if (isConfirmed) {
      txSuccess(txHash, 'Submission cleared successfully!');
    } else if (isTxError) {
      txError(txHash, 'Clear submission failed on-chain');
    }
  }, [txHash, isConfirmed, isTxError]);

  const clearSubmission = useCallback(async (userAddress: `0x${string}`) => {
    try {
      const hash = await writeContractAsync({
        address: VERIFY_REGISTRY_ADDRESS,
        abi: VERIFY_REGISTRY_ABI,
        functionName: 'clearCipherSubmission',
        args: [userAddress],
      });

      setTxHash(hash);
      txPending(hash, 'Clearing submission...');
      return hash;
    } catch (err: any) {
      console.error('Clear submission error:', err);
      txError(null, err?.shortMessage || 'Failed to clear submission');
      throw err;
    }
  }, [writeContractAsync]);

  return { clearSubmission, isPending, isConfirming, isConfirmed, txHash };
}

/**
 * Admin: Request decryption (makeDecryptable) - v0.9
 */
export function useRequestDecryption() {
  const { writeContractAsync, isPending } = useWriteContract();
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { isLoading: isConfirming, isSuccess: isConfirmed, isError: isTxError } = useWaitForTransactionReceipt({
    hash: txHash,
    confirmations: 1,
  });

  useEffect(() => {
    if (!txHash) return;

    if (isConfirmed) {
      txSuccess(txHash, 'Data marked as decryptable!');
    } else if (isTxError) {
      txError(txHash, 'Make decryptable failed on-chain');
    }
  }, [txHash, isConfirmed, isTxError]);

  const requestDecryption = useCallback(async (userAddress: `0x${string}`) => {
    try {
      const hash = await writeContractAsync({
        address: VERIFY_REGISTRY_ADDRESS,
        abi: VERIFY_REGISTRY_ABI,
        functionName: 'makeDecryptable',
        args: [userAddress],
      });

      setTxHash(hash);
      txPending(hash, 'Making data decryptable...');
      return hash;
    } catch (err: any) {
      console.error('Request decryption error:', err);
      txError(null, err?.shortMessage || 'Failed to request decryption');
      throw err;
    }
  }, [writeContractAsync]);

  return { requestDecryption, isPending, isConfirming, isConfirmed, txHash };
}

/**
 * Admin: Get encrypted handle for user
 */
export function useEncryptedHandle(userAddress?: `0x${string}`) {
  const { data: handle, isLoading } = useReadContract({
    address: VERIFY_REGISTRY_ADDRESS,
    abi: VERIFY_REGISTRY_ABI,
    functionName: 'getEncryptedHandle',
    args: userAddress ? [userAddress] : undefined,
    query: {
      enabled: !!userAddress,
    },
  });

  return { handle, isLoading };
}

/**
 * Admin: Decrypt user's KYC data (v0.9 public decrypt)
 */
export function useDecryptKycData() {
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [decryptedData, setDecryptedData] = useState<string | null>(null);
  const [decryptionResult, setDecryptionResult] = useState<{
    abiEncoded: `0x${string}`;
    proof: `0x${string}`;
  } | null>(null);

  const decryptData = useCallback(async (handle: `0x${string}`) => {
    setIsDecrypting(true);
    setDecryptedData(null);
    setDecryptionResult(null);

    try {
      const result = await publicDecryptHandles([handle]);

      // Decode the euint256 value back to string
      const value = result.values[0];
      if (typeof value === 'bigint') {
        const decoded = decodeKycData(value);
        setDecryptedData(decoded);
      } else {
        setDecryptedData(String(value));
      }

      setDecryptionResult({
        abiEncoded: result.abiEncoded,
        proof: result.proof,
      });

      toast.success('Data decrypted successfully');
      return result;
    } catch (err) {
      console.error('Decryption error:', err);
      toast.error('Failed to decrypt data');
      throw err;
    } finally {
      setIsDecrypting(false);
    }
  }, []);

  return { decryptData, isDecrypting, decryptedData, decryptionResult };
}

/**
 * Admin: Approve with decryption proof (v0.9)
 */
export function useApproveWithProof() {
  const { writeContractAsync, isPending } = useWriteContract();
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { isLoading: isConfirming, isSuccess: isConfirmed, isError: isTxError } = useWaitForTransactionReceipt({
    hash: txHash,
    confirmations: 1,
  });

  useEffect(() => {
    if (!txHash) return;

    if (isConfirmed) {
      txSuccess(txHash, 'User approved with proof verification!');
    } else if (isTxError) {
      txError(txHash, 'Approve with proof failed on-chain');
    }
  }, [txHash, isConfirmed, isTxError]);

  const approveWithProof = useCallback(async (
    userAddress: `0x${string}`,
    abiEncodedCleartext: `0x${string}`,
    decryptionProof: `0x${string}`
  ) => {
    try {
      const hash = await writeContractAsync({
        address: VERIFY_REGISTRY_ADDRESS,
        abi: VERIFY_REGISTRY_ABI,
        functionName: 'approveWithProof',
        args: [userAddress, abiEncodedCleartext, decryptionProof],
      });

      setTxHash(hash);
      txPending(hash, 'Approving with proof verification...');
      return hash;
    } catch (err: any) {
      console.error('Approve with proof error:', err);
      txError(null, err?.shortMessage || 'Failed to approve with proof');
      throw err;
    }
  }, [writeContractAsync]);

  return { approveWithProof, isPending, isConfirming, isConfirmed, txHash };
}

/**
 * Watch for KYC submission events
 */
export function useWatchKycEvents(onEvent?: (user: string) => void) {
  useWatchContractEvent({
    address: VERIFY_REGISTRY_ADDRESS,
    abi: VERIFY_REGISTRY_ABI,
    eventName: 'KycSubmitted',
    onLogs(logs) {
      logs.forEach((log) => {
        const user = (log.args as any).user;
        if (user) {
          toast.info(`New KYC submission from ${user.substring(0, 8)}...`);
          onEvent?.(user);
        }
      });
    },
  });

  useWatchContractEvent({
    address: VERIFY_REGISTRY_ADDRESS,
    abi: VERIFY_REGISTRY_ABI,
    eventName: 'KycStatusUpdated',
    onLogs(logs) {
      logs.forEach((log) => {
        const args = log.args as any;
        const { user, status } = args;
        if (user && status !== undefined) {
          const statusName = ['None', 'Pending', 'Approved', 'Rejected'][status];
          toast.info(`KYC ${statusName} for ${user.substring(0, 8)}...`);
        }
      });
    },
  });

  useWatchContractEvent({
    address: VERIFY_REGISTRY_ADDRESS,
    abi: VERIFY_REGISTRY_ABI,
    eventName: 'DecryptionRequested',
    onLogs(logs) {
      logs.forEach((log) => {
        const args = log.args as any;
        const { user } = args;
        if (user) {
          toast.info(`Decryption requested for ${user.substring(0, 8)}...`);
        }
      });
    },
  });
}
