import { toast } from 'sonner';
import { ExternalLink } from 'lucide-react';

// Sepolia block explorer
const BLOCK_EXPLORER_URL = 'https://sepolia.etherscan.io';

/**
 * Get transaction URL for block explorer
 */
export function getTxUrl(hash: string): string {
  return `${BLOCK_EXPLORER_URL}/tx/${hash}`;
}

/**
 * Truncate transaction hash for display
 */
export function truncateHash(hash: string): string {
  if (!hash) return '';
  return `${hash.substring(0, 10)}...${hash.substring(hash.length - 8)}`;
}

/**
 * Toast component with transaction link
 */
function TxLink({ hash, label }: { hash: string; label: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span>{label}</span>
      <a
        href={getTxUrl(hash)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-600 hover:underline"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="font-mono">{truncateHash(hash)}</span>
        <ExternalLink className="w-3 h-3" />
      </a>
    </div>
  );
}

/**
 * Show pending transaction toast
 */
export function txPending(hash: string, message: string = 'Transaction submitted'): string | number {
  return toast.loading(
    <TxLink hash={hash} label={message} />,
    {
      duration: Infinity,
      id: hash,
    }
  );
}

/**
 * Show successful transaction toast
 */
export function txSuccess(hash: string, message: string = 'Transaction confirmed'): string | number {
  return toast.success(
    <TxLink hash={hash} label={message} />,
    {
      id: hash,
      duration: 5000,
    }
  );
}

/**
 * Show failed transaction toast
 */
export function txError(hash: string | null, message: string = 'Transaction failed'): string | number {
  if (hash) {
    return toast.error(
      <TxLink hash={hash} label={message} />,
      {
        id: hash,
        duration: 8000,
      }
    );
  }
  return toast.error(message, { duration: 5000 });
}

/**
 * Dismiss a specific toast
 */
export function txDismiss(hash: string): void {
  toast.dismiss(hash);
}
