import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Lock, Zap, CheckCircle2, BookOpen } from 'lucide-react';

export function LandingPage() {
    return (
        <div className="container mx-auto px-4 py-16">
            {/* Hero Section */}
            <section className="text-center max-w-4xl mx-auto mb-20">
                <div className="mb-8">
                    <h1 className="text-5xl md:text-6xl font-bold mb-6">
                        <span className="text-gradient">Privacy-First Identity</span>
                        <br />
                        Verification
                    </h1>
                    <p className="text-xl text-neutral-700 mb-8">
                        Your data stays encrypted. Always.
                    </p>
                </div>

                <div className="flex gap-4 justify-center flex-wrap">
                    <Link to="/submit">
                        <Button size="lg" className="text-lg px-8">
                            Get Verified
                        </Button>
                    </Link>
                    <Link to="/docs">
                        <Button size="lg" variant="outline" className="text-lg px-8">
                            <BookOpen className="w-5 h-5 mr-2" />
                            Learn More
                        </Button>
                    </Link>
                </div>

                {/* Decorative element */}
                <div className="mt-12 relative">
                    <div className="w-32 h-32 mx-auto bg-gradient-fhe rounded-full opacity-20 blur-3xl"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                        <Shield className="w-16 h-16 text-primary-600 animate-pulse" />
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="mb-20">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="card-hover">
                        <CardHeader>
                            <Lock className="w-12 h-12 text-primary-600 mb-4" />
                            <CardTitle>FHE Encrypted</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription>
                                Fully homomorphic encryption keeps your data private on-chain
                            </CardDescription>
                        </CardContent>
                    </Card>

                    <Card className="card-hover">
                        <CardHeader>
                            <Zap className="w-12 h-12 text-primary-600 mb-4" />
                            <CardTitle>Fast Verify</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription>
                                Quick verification process with real-time status updates
                            </CardDescription>
                        </CardContent>
                    </Card>

                    <Card className="card-hover">
                        <CardHeader>
                            <Shield className="w-12 h-12 text-primary-600 mb-4" />
                            <CardTitle>Secure Storage</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription>
                                Encrypted data stored securely on the blockchain
                            </CardDescription>
                        </CardContent>
                    </Card>

                    <Card className="card-hover">
                        <CardHeader>
                            <CheckCircle2 className="w-12 h-12 text-primary-600 mb-4" />
                            <CardTitle>Trusted by DeFi</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription>
                                Industry-standard KYC verification for decentralized finance
                            </CardDescription>
                        </CardContent>
                    </Card>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="max-w-3xl mx-auto">
                <h2 className="text-3xl font-bold text-center mb-12">How FHE Verification Works</h2>

                <div className="space-y-8">
                    <div className="flex gap-6 items-start">
                        <div className="flex-shrink-0 w-12 h-12 bg-primary-500 text-white rounded-full flex items-center justify-center text-xl font-bold">
                            1
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold mb-2">Enter Data</h3>
                            <p className="text-neutral-700">
                                Fill in your personal information and identity document details in our secure form.
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-6 items-start">
                        <div className="flex-shrink-0 w-12 h-12 bg-primary-500 text-white rounded-full flex items-center justify-center text-xl font-bold">
                            2
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold mb-2">Encrypt Locally</h3>
                            <p className="text-neutral-700">
                                Your browser encrypts the data using FHE before it leaves your device. We never see your plaintext data.
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-6 items-start">
                        <div className="flex-shrink-0 w-12 h-12 bg-primary-500 text-white rounded-full flex items-center justify-center text-xl font-bold">
                            3
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold mb-2">Submit to Chain</h3>
                            <p className="text-neutral-700">
                                The encrypted data is submitted to the blockchain where it remains private and secure.
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-6 items-start">
                        <div className="flex-shrink-0 w-12 h-12 bg-primary-500 text-white rounded-full flex items-center justify-center text-xl font-bold">
                            4
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold mb-2">Get Verified</h3>
                            <p className="text-neutral-700">
                                Administrators review your submission and approve or reject your KYC status.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-12 text-center">
                    <Link to="/submit">
                        <Button size="lg">Start Your Verification</Button>
                    </Link>
                </div>
            </section>
        </div>
    );
}
