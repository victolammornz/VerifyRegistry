import { useEffect } from 'react';
import { useWaitForTransactionReceipt } from 'wagmi';
import { txPending, txSuccess, txError, txDismiss } from '@/lib/txToast';

interface UseTransactionToastOptions {
  hash?: `0x${string}`;
  pendingMessage?: string;
  successMessage?: string;
  errorMessage?: string;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

/**
 * Hook to show toast notifications for transaction status
 * Tracks on-chain confirmation and shows appropriate toast
 */
export function useTransactionToast({
  hash,
  pendingMessage = 'Transaction submitted',
  successMessage = 'Transaction confirmed',
  errorMessage = 'Transaction failed',
  onSuccess,
  onError,
}: UseTransactionToastOptions) {
  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
    isError,
    error,
  } = useWaitForTransactionReceipt({
    hash,
    confirmations: 1,
  });

  useEffect(() => {
    if (!hash) return;

    // Show pending toast when hash is available
    txPending(hash, pendingMessage);

    return () => {
      // Cleanup: dismiss toast when component unmounts
      // Only if still pending
      if (isConfirming) {
        txDismiss(hash);
      }
    };
  }, [hash, pendingMessage, isConfirming]);

  useEffect(() => {
    if (!hash) return;

    if (isConfirmed) {
      txSuccess(hash, successMessage);
      onSuccess?.();
    }
  }, [hash, isConfirmed, successMessage, onSuccess]);

  useEffect(() => {
    if (!hash) return;

    if (isError) {
      txError(hash, errorMessage);
      onError?.(error as Error);
    }
  }, [hash, isError, errorMessage, error, onError]);

  return {
    isConfirming,
    isConfirmed,
    isError,
    error,
  };
}
