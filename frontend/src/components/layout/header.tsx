import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { useIsAdmin } from '@/hooks/useVerifyRegistry';

export function Header() {
    const { isAdmin } = useIsAdmin();

    return (
        <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
            <div className="container mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-gradient-fhe rounded-lg flex items-center justify-center">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold text-gradient">VerifyRegistry</span>
                    </Link>

                    {/* Navigation */}
                    <nav className="hidden md:flex items-center gap-6">
                        <Link
                            to="/docs"
                            className="text-neutral-700 hover:text-primary-600 transition-colors"
                        >
                            Documentation
                        </Link>
                        <Link
                            to="/dashboard"
                            className="text-neutral-700 hover:text-primary-600 transition-colors"
                        >
                            Dashboard
                        </Link>
                        <Link
                            to="/submit"
                            className="text-neutral-700 hover:text-primary-600 transition-colors"
                        >
                            Submit KYC
                        </Link>
                        {isAdmin && (
                            <Link
                                to="/admin"
                                className="text-neutral-700 hover:text-primary-600 transition-colors font-medium"
                            >
                                Admin Console
                            </Link>
                        )}
                    </nav>

                    {/* Wallet Connection */}
                    <ConnectButton />
                </div>
            </div>
        </header>
    );
}
