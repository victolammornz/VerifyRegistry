import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import {
    ShieldCheck,
    Lock,
    UserCheck,
    FileCheck,
    CheckCircle,
    Clock,
    XCircle,
    Eye,
    Unlock,
    ArrowRight,
    Home,
    AlertCircle,
} from 'lucide-react';

export function DocsPage() {
    return (
        <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-12 text-center">
                    <div className="w-20 h-20 bg-gradient-fhe rounded-full flex items-center justify-center mx-auto mb-6">
                        <ShieldCheck className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold mb-4">VerifyRegistry Documentation</h1>
                    <p className="text-xl text-neutral-700">
                        Privacy-Preserving KYC Verification Platform
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                        Powered by Zama fhEVM v0.9 - Fully Homomorphic Encryption
                    </p>
                </div>

                {/* What is VerifyRegistry */}
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <AlertCircle className="w-5 h-5" />
                            What is VerifyRegistry?
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-neutral-700">
                            VerifyRegistry is a decentralized KYC (Know Your Customer) verification platform that uses
                            Fully Homomorphic Encryption (FHE) to protect user privacy while enabling compliance verification.
                        </p>
                        <div className="bg-primary-50 p-4 rounded-lg">
                            <h4 className="font-semibold mb-2 flex items-center gap-2">
                                <Lock className="w-4 h-4 text-primary-600" />
                                Key Features
                            </h4>
                            <ul className="list-disc list-inside space-y-2 text-sm text-neutral-700">
                                <li>End-to-end encryption of sensitive identity data</li>
                                <li>Data encrypted in your browser before submission</li>
                                <li>On-chain verification without exposing raw data</li>
                                <li>Admin can verify without seeing plaintext data</li>
                                <li>Self-relaying decryption model (Zama fhEVM v0.9)</li>
                            </ul>
                        </div>
                    </CardContent>
                </Card>

                {/* How It Works */}
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5" />
                            How It Works
                        </CardTitle>
                        <CardDescription>The complete KYC verification workflow</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Step 1: User Submission */}
                        <div className="flex gap-4">
                            <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                                    1
                                </div>
                            </div>
                            <div className="flex-1">
                                <h4 className="font-semibold text-lg mb-2 flex items-center gap-2">
                                    <UserCheck className="w-5 h-5 text-primary-600" />
                                    User Submits KYC Data
                                </h4>
                                <p className="text-sm text-neutral-700 mb-3">
                                    Users fill out their personal information and identity document details through a secure form.
                                </p>
                                <div className="bg-neutral-50 p-3 rounded-lg text-sm">
                                    <p className="font-medium mb-2">Required Information:</p>
                                    <ul className="list-disc list-inside space-y-1 text-neutral-600">
                                        <li>Full Legal Name</li>
                                        <li>Date of Birth</li>
                                        <li>Nationality</li>
                                        <li>Document Type (Passport/ID Card/Driver's License)</li>
                                        <li>Document Number</li>
                                        <li>Expiry Date</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <div className="border-l-2 border-neutral-200 ml-6 pl-10 py-2">
                            <div className="flex items-center gap-2 text-sm text-primary-600">
                                <Lock className="w-4 h-4" />
                                <span className="font-medium">Data is encrypted using FHE in your browser</span>
                            </div>
                        </div>

                        {/* Step 2: On-Chain Storage */}
                        <div className="flex gap-4">
                            <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                                    2
                                </div>
                            </div>
                            <div className="flex-1">
                                <h4 className="font-semibold text-lg mb-2 flex items-center gap-2">
                                    <Lock className="w-5 h-5 text-primary-600" />
                                    Encrypted Storage
                                </h4>
                                <p className="text-sm text-neutral-700 mb-3">
                                    The encrypted data (euint256) is stored on-chain. Your raw data never leaves your browser in plaintext.
                                </p>
                                <div className="bg-primary-50 p-3 rounded-lg text-sm">
                                    <p className="flex items-center gap-2 text-primary-700">
                                        <CheckCircle className="w-4 h-4" />
                                        <span className="font-medium">Status: Pending Review</span>
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Step 3: Admin Review */}
                        <div className="flex gap-4">
                            <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                                    3
                                </div>
                            </div>
                            <div className="flex-1">
                                <h4 className="font-semibold text-lg mb-2 flex items-center gap-2">
                                    <Eye className="w-5 h-5 text-primary-600" />
                                    Admin Review Process
                                </h4>
                                <p className="text-sm text-neutral-700 mb-3">
                                    Admins use a 3-step decryption process to verify user data:
                                </p>
                                <div className="space-y-2">
                                    <div className="flex items-start gap-2 text-sm">
                                        <Unlock className="w-4 h-4 text-neutral-600 mt-0.5" />
                                        <div>
                                            <span className="font-medium">Step 1: Make Decryptable</span>
                                            <p className="text-neutral-600">Mark the encrypted data for public decryption</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2 text-sm">
                                        <Eye className="w-4 h-4 text-neutral-600 mt-0.5" />
                                        <div>
                                            <span className="font-medium">Step 2: Decrypt Data</span>
                                            <p className="text-neutral-600">Retrieve the decrypted KYC information</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2 text-sm">
                                        <ShieldCheck className="w-4 h-4 text-neutral-600 mt-0.5" />
                                        <div>
                                            <span className="font-medium">Step 3: Approve with Proof</span>
                                            <p className="text-neutral-600">Verify and approve using cryptographic proof</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Step 4: Final Status */}
                        <div className="flex gap-4">
                            <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                                    4
                                </div>
                            </div>
                            <div className="flex-1">
                                <h4 className="font-semibold text-lg mb-2 flex items-center gap-2">
                                    <FileCheck className="w-5 h-5 text-primary-600" />
                                    Verification Result
                                </h4>
                                <p className="text-sm text-neutral-700 mb-3">
                                    Your KYC status will be updated to one of the following:
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="bg-accent-success-light p-3 rounded-lg text-center">
                                        <CheckCircle className="w-6 h-6 text-accent-success mx-auto mb-1" />
                                        <p className="text-sm font-medium text-accent-success">Approved</p>
                                    </div>
                                    <div className="bg-accent-warning-light p-3 rounded-lg text-center">
                                        <Clock className="w-6 h-6 text-accent-warning mx-auto mb-1" />
                                        <p className="text-sm font-medium text-accent-warning">Pending</p>
                                    </div>
                                    <div className="bg-accent-error-light p-3 rounded-lg text-center">
                                        <XCircle className="w-6 h-6 text-accent-error mx-auto mb-1" />
                                        <p className="text-sm font-medium text-accent-error">Rejected</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* User Guide */}
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <UserCheck className="w-5 h-5" />
                            User Guide
                        </CardTitle>
                        <CardDescription>Step-by-step instructions for users</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <h4 className="font-semibold mb-3">1. Connect Your Wallet</h4>
                            <p className="text-sm text-neutral-700 mb-2">
                                Click "Connect Wallet" in the header and choose your preferred wallet provider (MetaMask, WalletConnect, etc.)
                            </p>
                            <div className="bg-accent-warning-light p-3 rounded-lg text-sm">
                                <p className="flex items-center gap-2 text-neutral-700">
                                    <AlertCircle className="w-4 h-4 text-accent-warning" />
                                    <span>Make sure you're connected to Sepolia testnet</span>
                                </p>
                            </div>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-3">2. Navigate to Submit KYC</h4>
                            <p className="text-sm text-neutral-700">
                                Go to the "Submit KYC" page from the navigation menu. You'll see a 4-step form process.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-3">3. Fill Out Your Information</h4>
                            <ul className="list-disc list-inside space-y-2 text-sm text-neutral-700">
                                <li><span className="font-medium">Step 1:</span> Enter your personal details (name, date of birth, nationality)</li>
                                <li><span className="font-medium">Step 2:</span> Provide identity document information</li>
                                <li><span className="font-medium">Step 3:</span> Review all information for accuracy</li>
                                <li><span className="font-medium">Step 4:</span> Your data is encrypted and submitted to the blockchain</li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-3">4. Check Your Status</h4>
                            <p className="text-sm text-neutral-700 mb-2">
                                Visit the Dashboard to view your current KYC verification status.
                            </p>
                            <div className="bg-primary-50 p-3 rounded-lg text-sm">
                                <p className="text-neutral-700">
                                    <span className="font-medium">Note:</span> If you already have a pending submission, you won't be able to submit again until it's reviewed.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Technical Details */}
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Lock className="w-5 h-5" />
                            Technical Details
                        </CardTitle>
                        <CardDescription>Understanding the privacy technology</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h4 className="font-semibold mb-2">Fully Homomorphic Encryption (FHE)</h4>
                            <p className="text-sm text-neutral-700">
                                FHE allows computations to be performed on encrypted data without decrypting it.
                                This means your KYC data remains encrypted on-chain while still being verifiable.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-2">Zama fhEVM v0.9</h4>
                            <p className="text-sm text-neutral-700 mb-2">
                                This platform uses Zama's fhEVM (Fully Homomorphic Encryption Virtual Machine) version 0.9,
                                which introduces a self-relaying decryption model.
                            </p>
                            <ul className="list-disc list-inside space-y-1 text-sm text-neutral-600">
                                <li>Client-side encryption using Relayer SDK</li>
                                <li>On-chain storage as euint256 (encrypted 256-bit integer)</li>
                                <li>Public decryption with cryptographic proofs</li>
                                <li>No trusted third-party oracle required</li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-2">Data Format</h4>
                            <p className="text-sm text-neutral-700 mb-2">
                                Your KYC data is formatted as a compact string (max 31 bytes) before encryption:
                            </p>
                            <div className="bg-neutral-100 p-3 rounded font-mono text-xs">
                                Name|DOB|Country|DocType|DocNumber
                            </div>
                        </div>

                        <div className="bg-accent-success-light p-4 rounded-lg">
                            <p className="text-sm text-neutral-700 flex items-start gap-2">
                                <CheckCircle className="w-5 h-5 text-accent-success mt-0.5 flex-shrink-0" />
                                <span>
                                    <span className="font-medium">Privacy Guarantee:</span> Your raw data is never
                                    transmitted in plaintext. It's encrypted in your browser using FHE before being
                                    sent to the blockchain.
                                </span>
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* FAQ */}
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle>Frequently Asked Questions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h4 className="font-semibold mb-2">Can I submit KYC multiple times?</h4>
                            <p className="text-sm text-neutral-700">
                                No. Once you submit KYC, you cannot submit again while your application is pending or approved.
                                If rejected, you can resubmit with corrected information.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-2">How long does verification take?</h4>
                            <p className="text-sm text-neutral-700">
                                Verification typically takes 1-2 business days. You'll be able to check your status on the Dashboard.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-2">Is my data really private?</h4>
                            <p className="text-sm text-neutral-700">
                                Yes. Your data is encrypted using FHE before leaving your browser. Even administrators
                                need to perform a special decryption process to view your information, and this action
                                is recorded on-chain.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-2">What happens if I get rejected?</h4>
                            <p className="text-sm text-neutral-700">
                                If your KYC is rejected, you'll see a rejection notice with an option to resubmit.
                                Make sure to provide accurate information on your second attempt.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-2">Which networks are supported?</h4>
                            <p className="text-sm text-neutral-700">
                                Currently, VerifyRegistry is deployed on Sepolia testnet. Make sure your wallet is
                                connected to the correct network.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Call to Action */}
                <Card className="bg-gradient-fhe text-white">
                    <CardContent className="py-8 text-center">
                        <h3 className="text-2xl font-bold mb-4">Ready to Get Verified?</h3>
                        <p className="mb-6">
                            Start your privacy-preserving KYC verification process today
                        </p>
                        <div className="flex justify-center gap-4">
                            <Button asChild variant="secondary" size="lg">
                                <Link to="/">
                                    <Home className="w-4 h-4 mr-2" />
                                    Home
                                </Link>
                            </Button>
                            <Button asChild className="bg-white text-primary-600 hover:bg-neutral-100" size="lg">
                                <Link to="/submit">
                                    Submit KYC <ArrowRight className="w-4 h-4 ml-2" />
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
