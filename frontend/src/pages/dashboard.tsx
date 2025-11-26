import { useAccount } from 'wagmi';
import { Navigate, Link } from 'react-router-dom';
import { useUserKycRecord } from '@/hooks/useVerifyRegistry';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { KycStatus, STATUS_LABELS } from '@/constants/contracts';
import { CheckCircle2, XCircle, Clock, AlertCircle, Lock, Calendar } from 'lucide-react';

export function DashboardPage() {
    const { address, isConnected } = useAccount();
    const { record, isLoading } = useUserKycRecord(address);

    if (!isConnected) {
        return <Navigate to="/" replace />;
    }

    const getStatusIcon = (status?: KycStatus) => {
        switch (status) {
            case KycStatus.Approved:
                return <CheckCircle2 className="w-16 h-16 text-accent-success" />;
            case KycStatus.Rejected:
                return <XCircle className="w-16 h-16 text-accent-error" />;
            case KycStatus.Pending:
                return <Clock className="w-16 h-16 text-accent-warning animate-pulse" />;
            default:
                return <AlertCircle className="w-16 h-16 text-neutral-700" />;
        }
    };

    const getStatusBadge = (status?: KycStatus) => {
        const colors = {
            [KycStatus.Approved]: 'bg-accent-success-light text-accent-success',
            [KycStatus.Rejected]: 'bg-accent-error-light text-accent-error',
            [KycStatus.Pending]: 'bg-accent-warning-light text-accent-warning',
            [KycStatus.None]: 'bg-neutral-100 text-neutral-700',
        };

        const color = status !== undefined ? colors[status] : colors[KycStatus.None];

        return (
            <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold ${color}`}>
                {status !== undefined ? STATUS_LABELS[status] : 'No Submission'}
            </span>
        );
    };

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-4xl font-bold mb-8">Your KYC Dashboard</h1>

                {isLoading ? (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto"></div>
                            <p className="mt-4 text-muted-foreground">Loading your KYC status...</p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-6">
                        {/* Status Card */}
                        <Card className="overflow-hidden">
                            <div className="bg-gradient-to-r from-primary-50 to-primary-100 p-6 border-b">
                                <CardTitle className="text-2xl mb-2">Your KYC Status</CardTitle>
                                <CardDescription className="text-base">
                                    Current verification status and details
                                </CardDescription>
                            </div>
                            <CardContent className="pt-12 pb-12">
                                <div className="text-center">
                                    <div className="mb-6 flex justify-center">
                                        {getStatusIcon(record?.status)}
                                    </div>
                                    <div className="mb-4">
                                        {getStatusBadge(record?.status)}
                                    </div>

                                    {record?.status === KycStatus.Pending && (
                                        <div className="mt-6 text-neutral-700">
                                            <p className="text-lg">Your submission is being reviewed</p>
                                            <p className="text-sm text-muted-foreground mt-2">
                                                Estimated time: 24-48 hours
                                            </p>
                                        </div>
                                    )}

                                    {record?.status === KycStatus.Approved && (
                                        <div className="mt-6">
                                            <p className="text-lg text-accent-success font-semibold">
                                                Welcome to the network!
                                            </p>
                                            <p className="text-sm text-muted-foreground mt-2">
                                                Full access granted
                                            </p>
                                        </div>
                                    )}

                                    {record?.status === KycStatus.Rejected && (
                                        <div className="mt-6">
                                            <p className="text-lg text-accent-error font-semibold">
                                                Submission Rejected
                                            </p>
                                            <p className="text-sm text-muted-foreground mt-2 mb-4">
                                                Please resubmit with valid documentation
                                            </p>
                                            <Link to="/submit">
                                                <Button>Resubmit Application</Button>
                                            </Link>
                                        </div>
                                    )}

                                    {(!record || record?.status === KycStatus.None) && (
                                        <div className="mt-6">
                                            <p className="text-lg text-neutral-700 mb-4">
                                                You haven't submitted your KYC yet
                                            </p>
                                            <Link to="/submit">
                                                <Button size="lg">Submit KYC Application</Button>
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Info Cards Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Encryption Status */}
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center gap-3 mb-2">
                                        <Lock className="w-6 h-6 text-primary-600" />
                                        <CardTitle>Encryption Status</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Data Encrypted</span>
                                        <span className="text-sm font-medium">
                                            {record?.hasSubmission ? '✓ Yes' : '✗ No'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Network</span>
                                        <span className="text-sm font-medium">Sepolia Testnet</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Encryption Type</span>
                                        <span className="text-sm font-medium">FHE (euint256)</span>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Account Info */}
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center gap-3 mb-2">
                                        <Calendar className="w-6 h-6 text-primary-600" />
                                        <CardTitle>Account Information</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Address</span>
                                        <span className="text-sm font-mono">
                                            {address?.substring(0, 6)}...{address?.substring(38)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Has Submission</span>
                                        <span className="text-sm font-medium">
                                            {record?.hasSubmission ? 'Yes' : 'No'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Approved</span>
                                        <span className="text-sm font-medium">
                                            {record?.isApproved ? 'Yes' : 'No'}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Help Section */}
                        <Card className="bg-neutral-50 border-neutral-200">
                            <CardContent className="py-6">
                                <div className="flex items-start gap-4">
                                    <AlertCircle className="w-5 h-5 text-primary-600 mt-1 flex-shrink-0" />
                                    <div>
                                        <h3 className="font-semibold mb-2">Need Help?</h3>
                                        <p className="text-sm text-neutral-700">
                                            If you have questions about the verification process or need to update your information,
                                            please contact our support team.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </div>
    );
}
