import { useState } from 'react';
import { useAccount } from 'wagmi';
import { Navigate } from 'react-router-dom';
import {
    useIsAdmin,
    useSetKycStatus,
    useClearSubmission,
    useRequestDecryption,
    useUserKycRecord,
    useWatchKycEvents,
    useEncryptedHandle,
    useDecryptKycData,
    useApproveWithProof
} from '@/hooks/useVerifyRegistry';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { KycStatus, STATUS_LABELS } from '@/constants/contracts';
import { Search, CheckCircle, XCircle, Trash2, Unlock, Eye, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { truncateAddress } from '@/lib/utils';

export function AdminPage() {
    const { isConnected } = useAccount();
    const { isAdmin, owner } = useIsAdmin();
    const [searchAddress, setSearchAddress] = useState('');
    const [selectedUser, setSelectedUser] = useState<string>('');

    const { record, isLoading, refetch } = useUserKycRecord(selectedUser as `0x${string}`);
    const { setKycStatus, isPending: isStatusPending } = useSetKycStatus();
    const { clearSubmission, isPending: isClearPending } = useClearSubmission();
    const { requestDecryption, isPending: isDecryptPending } = useRequestDecryption();
    const { handle: encryptedHandle } = useEncryptedHandle(selectedUser as `0x${string}`);
    const { decryptData, isDecrypting, decryptedData, decryptionResult } = useDecryptKycData();
    const { approveWithProof, isPending: isApprovingWithProof } = useApproveWithProof();

    // Watch for events
    useWatchKycEvents((user) => {
        // Refresh if viewing this user
        if (user.toLowerCase() === selectedUser.toLowerCase()) {
            refetch();
        }
    });

    if (!isConnected) {
        return <Navigate to="/" replace />;
    }

    if (!isAdmin) {
        return (
            <div className="container mx-auto px-4 py-12">
                <Card className="max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle>Access Denied</CardTitle>
                        <CardDescription>Only the contract owner can access the admin console</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            Contract Owner: <code className="font-mono">{owner}</code>
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const handleSearch = () => {
        if (searchAddress && searchAddress.startsWith('0x') && searchAddress.length === 42) {
            setSelectedUser(searchAddress);
        } else {
            toast.error('Invalid Ethereum address');
        }
    };

    const handleApprove = async () => {
        if (!selectedUser) return;
        try {
            await setKycStatus(selectedUser as `0x${string}`, true);
            refetch();
        } catch (error) {
            console.error(error);
        }
    };

    const handleReject = async () => {
        if (!selectedUser) return;
        try {
            await setKycStatus(selectedUser as `0x${string}`, false);
            refetch();
        } catch (error) {
            console.error(error);
        }
    };

    const handleClear = async () => {
        if (!selectedUser) return;
        if (!confirm('Are you sure you want to clear this submission?')) return;

        try {
            await clearSubmission(selectedUser as `0x${string}`);
            refetch();
        } catch (error) {
            console.error(error);
        }
    };

    const handleRequestDecryption = async () => {
        if (!selectedUser) return;
        try {
            await requestDecryption(selectedUser as `0x${string}`);
            toast.info('Data marked as decryptable. Now click "Decrypt Data" to view.');
        } catch (error) {
            console.error(error);
        }
    };

    const handleDecryptData = async () => {
        if (!encryptedHandle) {
            toast.error('No encrypted handle found. Request decryption first.');
            return;
        }
        try {
            await decryptData(encryptedHandle as `0x${string}`);
        } catch (error) {
            console.error(error);
        }
    };

    const handleApproveWithProof = async () => {
        if (!selectedUser || !decryptionResult) {
            toast.error('Please decrypt the data first');
            return;
        }
        try {
            await approveWithProof(
                selectedUser as `0x${string}`,
                decryptionResult.abiEncoded,
                decryptionResult.proof
            );
            refetch();
        } catch (error) {
            console.error(error);
        }
    };

    const getStatusBadge = (status?: KycStatus) => {
        const configs = {
            [KycStatus.Approved]: { bg: 'bg-accent-success-light', text: 'text-accent-success', icon: CheckCircle },
            [KycStatus.Rejected]: { bg: 'bg-accent-error-light', text: 'text-accent-error', icon: XCircle },
            [KycStatus.Pending]: { bg: 'bg-accent-warning-light', text: 'text-accent-warning', icon: null },
            [KycStatus.None]: { bg: 'bg-neutral-100', text: 'text-neutral-700', icon: null },
        };

        const config = status !== undefined ? configs[status] : configs[KycStatus.None];
        const Icon = config.icon;

        return (
            <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}>
                {Icon && <Icon className="w-4 h-4" />}
                {status !== undefined ? STATUS_LABELS[status] : 'No Submission'}
            </span>
        );
    };

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold mb-2">Admin Console</h1>
                    <p className="text-neutral-700">
                        Manage KYC submissions and user verifications
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Contract Owner
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs font-mono">{truncateAddress(owner || '', 6)}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Network
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-lg font-bold">Sepolia</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                FHE Type
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-lg font-bold">euint256</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Status
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <span className="inline-flex items-center gap-1 text-accent-success text-sm font-medium">
                                <div className="w-2 h-2 bg-accent-success rounded-full animate-pulse"></div>
                                Active
                            </span>
                        </CardContent>
                    </Card>
                </div>

                {/* User Search */}
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle>Search User</CardTitle>
                        <CardDescription>Enter a user's wallet address to view their KYC record</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={searchAddress}
                                onChange={(e) => setSearchAddress(e.target.value)}
                                placeholder="0x..."
                                className="flex-1 px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                            />
                            <Button onClick={handleSearch} disabled={!searchAddress}>
                                <Search className="w-4 h-4 mr-2" />
                                Search
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* User Review Panel */}
                {selectedUser && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                                <span>User Review</span>
                                {getStatusBadge(record?.status)}
                            </CardTitle>
                            <CardDescription className="font-mono text-xs">
                                {selectedUser}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {isLoading ? (
                                <div className="text-center py-8">
                                    <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full mx-auto"></div>
                                    <p className="mt-4 text-sm text-muted-foreground">Loading...</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* Record Info */}
                                    <div className="grid grid-cols-3 gap-4">
                                        <div>
                                            <p className="text-sm text-muted-foreground mb-1">Status</p>
                                            <p className="font-medium">
                                                {record?.status !== undefined ? STATUS_LABELS[record.status] : 'Unknown'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground mb-1">Has Submission</p>
                                            <p className="font-medium">{record?.hasSubmission ? 'Yes' : 'No'}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground mb-1">Approved</p>
                                            <p className="font-medium">{record?.isApproved ? 'Yes' : 'No'}</p>
                                        </div>
                                    </div>

                                    {/* Encrypted Data Info */}
                                    {record?.hasSubmission && (
                                        <div className="bg-neutral-50 p-4 rounded-lg space-y-4">
                                            <h4 className="font-semibold mb-2 flex items-center gap-2">
                                                <Unlock className="w-4 h-4" />
                                                Encrypted Data Handle
                                            </h4>

                                            {encryptedHandle && (
                                                <div className="text-xs font-mono bg-white p-2 rounded border break-all">
                                                    {encryptedHandle}
                                                </div>
                                            )}

                                            <p className="text-xs text-muted-foreground">
                                                The user's KYC data is encrypted on-chain. Follow these steps:
                                                <br />1. Click "Make Decryptable" to mark data for public decryption
                                                <br />2. Click "Decrypt Data" to retrieve the decrypted value
                                                <br />3. Click "Approve with Proof" to approve with verified decryption
                                            </p>

                                            <div className="flex gap-2 flex-wrap">
                                                <Button
                                                    onClick={handleRequestDecryption}
                                                    disabled={isDecryptPending}
                                                    variant="outline"
                                                    size="sm"
                                                >
                                                    <Unlock className="w-4 h-4 mr-2" />
                                                    {isDecryptPending ? 'Processing...' : '1. Make Decryptable'}
                                                </Button>

                                                <Button
                                                    onClick={handleDecryptData}
                                                    disabled={isDecrypting || !encryptedHandle}
                                                    variant="outline"
                                                    size="sm"
                                                >
                                                    <Eye className="w-4 h-4 mr-2" />
                                                    {isDecrypting ? 'Decrypting...' : '2. Decrypt Data'}
                                                </Button>

                                                <Button
                                                    onClick={handleApproveWithProof}
                                                    disabled={isApprovingWithProof || !decryptionResult}
                                                    size="sm"
                                                    className="bg-accent-success hover:bg-accent-success/90"
                                                >
                                                    <ShieldCheck className="w-4 h-4 mr-2" />
                                                    {isApprovingWithProof ? 'Approving...' : '3. Approve with Proof'}
                                                </Button>
                                            </div>

                                            {/* Decrypted Data Display */}
                                            {decryptedData && (
                                                <div className="mt-4 p-3 bg-white rounded border">
                                                    <h5 className="text-sm font-semibold mb-2 text-accent-success flex items-center gap-2">
                                                        <CheckCircle className="w-4 h-4" />
                                                        Decrypted KYC Data
                                                    </h5>
                                                    <p className="font-mono text-sm break-all">{decryptedData}</p>
                                                    <p className="text-xs text-muted-foreground mt-2">
                                                        Format: Name|DOB|Country|DocType|DocNumber
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="border-t pt-6">
                                        <h4 className="font-semibold mb-4">Actions</h4>
                                        <div className="flex gap-3 flex-wrap">
                                            <Button
                                                onClick={handleApprove}
                                                disabled={isStatusPending || !record?.hasSubmission}
                                                className="bg-accent-success hover:bg-accent-success/90"
                                            >
                                                <CheckCircle className="w-4 h-4 mr-2" />
                                                Approve
                                            </Button>

                                            <Button
                                                onClick={handleReject}
                                                disabled={isStatusPending || !record?.hasSubmission}
                                                variant="destructive"
                                            >
                                                <XCircle className="w-4 h-4 mr-2" />
                                                Reject
                                            </Button>

                                            <Button
                                                onClick={handleClear}
                                                disabled={isClearPending || !record?.hasSubmission}
                                                variant="outline"
                                            >
                                                <Trash2 className="w-4 h-4 mr-2" />
                                                Clear Submission
                                            </Button>
                                        </div>
                                    </div>

                                    {!record?.hasSubmission && (
                                        <div className="bg-neutral-50 p-6 rounded-lg text-center">
                                            <p className="text-muted-foreground">
                                                This user has not submitted any KYC data yet.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {!selectedUser && (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <Search className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                            <p className="text-neutral-500">
                                Search for a user address to view their KYC record
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
