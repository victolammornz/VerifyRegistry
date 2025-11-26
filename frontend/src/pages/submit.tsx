import { useState } from 'react';
import { useAccount } from 'wagmi';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useSubmitKyc, useUserKycRecord } from '@/hooks/useVerifyRegistry';
import { encryptKycData, formatKycData, isFheAvailable, isFheReady } from '@/lib/fhe';
import { KycStatus, STATUS_LABELS } from '@/constants/contracts';
import { Lock, ArrowRight, ArrowLeft, ShieldCheck, Clock, CheckCircle, XCircle, Home } from 'lucide-react';

const kycSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
    nationality: z.string().min(2, 'Nationality is required'),
    documentType: z.enum(['passport', 'id-card', 'drivers-license']),
    documentNumber: z.string().min(5, 'Document number is required'),
    expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
});

type KycFormData = z.infer<typeof kycSchema>;

export function SubmitPage() {
    const { address, isConnected } = useAccount();
    const navigate = useNavigate();
    const { record } = useUserKycRecord(address);
    const { submitKyc, isPending } = useSubmitKyc();

    const [step, setStep] = useState(1);
    const [allowResubmit, setAllowResubmit] = useState(false);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<KycFormData>({
        resolver: zodResolver(kycSchema),
        defaultValues: {
            documentType: 'passport',
        },
    });

    const formData = watch();

    if (!isConnected) {
        return <Navigate to="/" replace />;
    }

    // Show status page if user already has a pending or approved KYC
    if (record?.status === KycStatus.Pending && record?.hasSubmission) {
        return (
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-2xl mx-auto">
                    <Card>
                        <CardHeader className="text-center">
                            <div className="w-20 h-20 bg-accent-warning-light rounded-full flex items-center justify-center mx-auto mb-4">
                                <Clock className="w-10 h-10 text-accent-warning" />
                            </div>
                            <CardTitle className="text-2xl">KYC Under Review</CardTitle>
                            <CardDescription>
                                Your KYC submission is currently being reviewed by our team
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="bg-accent-warning-light p-4 rounded-lg">
                                <p className="text-sm text-neutral-700">
                                    Your identity verification documents have been submitted and are pending review.
                                    This process typically takes 1-2 business days.
                                </p>
                            </div>

                            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                                <div className="w-2 h-2 bg-accent-warning rounded-full animate-pulse"></div>
                                <span>Status: {STATUS_LABELS[KycStatus.Pending]}</span>
                            </div>

                            <div className="flex justify-center gap-4">
                                <Button asChild variant="outline">
                                    <Link to="/">
                                        <Home className="w-4 h-4 mr-2" />
                                        Back to Home
                                    </Link>
                                </Button>
                                <Button asChild>
                                    <Link to="/dashboard">
                                        View Dashboard
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    // Show approved status if KYC is already approved
    if (record?.status === KycStatus.Approved) {
        return (
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-2xl mx-auto">
                    <Card>
                        <CardHeader className="text-center">
                            <div className="w-20 h-20 bg-accent-success-light rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="w-10 h-10 text-accent-success" />
                            </div>
                            <CardTitle className="text-2xl">KYC Approved</CardTitle>
                            <CardDescription>
                                Your identity has been verified successfully
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="bg-accent-success-light p-4 rounded-lg">
                                <p className="text-sm text-neutral-700">
                                    Congratulations! Your KYC verification has been approved.
                                    You now have full access to all platform features.
                                </p>
                            </div>

                            <div className="flex items-center justify-center gap-2 text-sm text-accent-success font-medium">
                                <CheckCircle className="w-4 h-4" />
                                <span>Status: {STATUS_LABELS[KycStatus.Approved]}</span>
                            </div>

                            <div className="flex justify-center gap-4">
                                <Button asChild variant="outline">
                                    <Link to="/">
                                        <Home className="w-4 h-4 mr-2" />
                                        Back to Home
                                    </Link>
                                </Button>
                                <Button asChild>
                                    <Link to="/dashboard">
                                        View Dashboard
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    // Show rejected status with option to resubmit
    if (record?.status === KycStatus.Rejected && !allowResubmit) {
        return (
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-2xl mx-auto">
                    <Card>
                        <CardHeader className="text-center">
                            <div className="w-20 h-20 bg-accent-error-light rounded-full flex items-center justify-center mx-auto mb-4">
                                <XCircle className="w-10 h-10 text-accent-error" />
                            </div>
                            <CardTitle className="text-2xl">KYC Rejected</CardTitle>
                            <CardDescription>
                                Your previous submission was not approved
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="bg-accent-error-light p-4 rounded-lg">
                                <p className="text-sm text-neutral-700">
                                    Unfortunately, your previous KYC submission was rejected.
                                    Please review your information and submit again with accurate details.
                                </p>
                            </div>

                            <div className="flex items-center justify-center gap-2 text-sm text-accent-error font-medium">
                                <XCircle className="w-4 h-4" />
                                <span>Status: {STATUS_LABELS[KycStatus.Rejected]}</span>
                            </div>

                            <div className="flex justify-center gap-4">
                                <Button asChild variant="outline">
                                    <Link to="/">
                                        <Home className="w-4 h-4 mr-2" />
                                        Back to Home
                                    </Link>
                                </Button>
                                <Button onClick={() => setAllowResubmit(true)}>
                                    <ArrowRight className="w-4 h-4 mr-2" />
                                    Submit New KYC
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const onSubmit = async (data: KycFormData) => {
        if (!isFheAvailable()) {
            toast.error('FHE SDK not loaded. Please refresh the page.');
            return;
        }

        if (!isFheReady()) {
            toast.error('FHE SDK not initialized. Please connect your wallet first.');
            return;
        }

        if (!address) {
            toast.error('Please connect your wallet first.');
            return;
        }

        try {
            setStep(4);

            // Format data as compact string (max 31 bytes for euint256)
            const compactData = formatKycData(data);

            // Encrypt the data using v0.9 relayer-sdk
            const { encryptedHandle, proof } = await encryptKycData(compactData, address);

            // Submit to blockchain
            await submitKyc(encryptedHandle, proof);

            toast.success('KYC submitted successfully!');
            setTimeout(() => navigate('/dashboard'), 2000);
        } catch (error) {
            console.error('Submission error:', error);
            toast.error('Failed to submit KYC. Please try again.');
            setStep(3);
        }
    };

    const renderStep1 = () => (
        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium mb-2">Full Legal Name *</label>
                <input
                    {...register('name')}
                    type="text"
                    className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="John Doe"
                />
                {errors.name && <p className="text-sm text-accent-error mt-1">{errors.name.message}</p>}
            </div>

            <div>
                <label className="block text-sm font-medium mb-2">Date of Birth *</label>
                <input
                    {...register('dateOfBirth')}
                    type="date"
                    className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                {errors.dateOfBirth && <p className="text-sm text-accent-error mt-1">{errors.dateOfBirth.message}</p>}
            </div>

            <div>
                <label className="block text-sm font-medium mb-2">Nationality *</label>
                <input
                    {...register('nationality')}
                    type="text"
                    className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="United States"
                />
                {errors.nationality && <p className="text-sm text-accent-error mt-1">{errors.nationality.message}</p>}
            </div>

            <div className="bg-primary-50 p-4 rounded-lg flex items-start gap-3">
                <Lock className="w-5 h-5 text-primary-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-neutral-700">
                    Your data will be encrypted before leaving your browser
                </p>
            </div>

            <div className="flex justify-end">
                <Button onClick={() => setStep(2)} size="lg">
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
            </div>
        </div>
    );

    const renderStep2 = () => (
        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium mb-3">Document Type *</label>
                <div className="grid grid-cols-3 gap-4">
                    <label className="relative cursor-pointer">
                        <input
                            {...register('documentType')}
                            type="radio"
                            value="passport"
                            className="peer sr-only"
                        />
                        <div className="border-2 border-neutral-200 rounded-lg p-4 text-center transition-all peer-checked:border-primary-600 peer-checked:bg-primary-50">
                            <div className="text-3xl mb-2">🛂</div>
                            <div className="text-sm font-medium">Passport</div>
                        </div>
                    </label>

                    <label className="relative cursor-pointer">
                        <input
                            {...register('documentType')}
                            type="radio"
                            value="id-card"
                            className="peer sr-only"
                        />
                        <div className="border-2 border-neutral-200 rounded-lg p-4 text-center transition-all peer-checked:border-primary-600 peer-checked:bg-primary-50">
                            <div className="text-3xl mb-2">🪪</div>
                            <div className="text-sm font-medium">ID Card</div>
                        </div>
                    </label>

                    <label className="relative cursor-pointer">
                        <input
                            {...register('documentType')}
                            type="radio"
                            value="drivers-license"
                            className="peer sr-only"
                        />
                        <div className="border-2 border-neutral-200 rounded-lg p-4 text-center transition-all peer-checked:border-primary-600 peer-checked:bg-primary-50">
                            <div className="text-3xl mb-2">🚗</div>
                            <div className="text-sm font-medium">License</div>
                        </div>
                    </label>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium mb-2">Document Number *</label>
                <input
                    {...register('documentNumber')}
                    type="text"
                    className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="AB1234567"
                />
                {errors.documentNumber && <p className="text-sm text-accent-error mt-1">{errors.documentNumber.message}</p>}
            </div>

            <div>
                <label className="block text-sm font-medium mb-2">Expiry Date *</label>
                <input
                    {...register('expiryDate')}
                    type="date"
                    className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                {errors.expiryDate && <p className="text-sm text-accent-error mt-1">{errors.expiryDate.message}</p>}
            </div>

            <div className="flex justify-between">
                <Button onClick={() => setStep(1)} variant="outline" size="lg">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button onClick={() => setStep(3)} size="lg">
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div className="space-y-6">
            <div className="space-y-4">
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg">Personal Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Name:</span>
                            <span className="font-medium">{formData.name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">DOB:</span>
                            <span className="font-medium">{formData.dateOfBirth}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Nationality:</span>
                            <span className="font-medium">{formData.nationality}</span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg">Document Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Type:</span>
                            <span className="font-medium capitalize">{formData.documentType?.replace('-', ' ')}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Number:</span>
                            <span className="font-medium">{formData.documentNumber}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Expiry:</span>
                            <span className="font-medium">{formData.expiryDate}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="bg-accent-warning-light p-4 rounded-lg">
                <p className="text-sm text-neutral-700">
                    ☑️ I confirm this information is accurate and complete
                </p>
            </div>

            <div className="flex justify-between">
                <Button onClick={() => setStep(2)} variant="outline" size="lg">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button
                    onClick={handleSubmit(onSubmit)}
                    size="lg"
                    disabled={isPending}
                >
                    Encrypt & Submit <ShieldCheck className="w-4 h-4 ml-2" />
                </Button>
            </div>
        </div>
    );

    const renderStep4 = () => (
        <div className="text-center py-12">
            <div className="w-20 h-20 bg-gradient-fhe rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                <Lock className="w-10 h-10 text-white" />
            </div>

            <h3 className="text-2xl font-bold mb-4">🔐 Encrypting Your Data</h3>

            <div className="space-y-3 max-w-md mx-auto mb-8">
                <p className="text-neutral-700">Generating encryption keys...</p>
                <p className="text-neutral-700">Encrypting personal data...</p>
                <p className="text-neutral-700">Creating zero-knowledge proof...</p>
                <p className="text-neutral-700">Submitting to blockchain...</p>
            </div>

            <div className="w-full max-w-md mx-auto bg-neutral-200 rounded-full h-2 overflow-hidden">
                <div className="h-full bg-primary-600 animate-pulse" style={{ width: '75%' }}></div>
            </div>

            <div className="mt-8 bg-primary-50 p-4 rounded-lg inline-block">
                <p className="text-sm text-neutral-700 flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    FHE Encryption Active - Your data is encrypted using Fully Homomorphic Encryption
                </p>
            </div>
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-4xl font-bold mb-2">Submit KYC Information</h1>
                <p className="text-neutral-700 mb-8">
                    All data is encrypted in your browser before submission
                </p>

                {/* Progress Stepper */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        {[1, 2, 3, 4].map((s) => (
                            <div key={s} className="flex items-center flex-1">
                                <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${step >= s ? 'bg-primary-600 text-white' : 'bg-neutral-200 text-neutral-500'
                                        }`}
                                >
                                    {s}
                                </div>
                                {s < 4 && (
                                    <div
                                        className={`flex-1 h-1 mx-2 transition-colors ${step > s ? 'bg-primary-600' : 'bg-neutral-200'
                                            }`}
                                    ></div>
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between mt-2 text-sm">
                        <span className={step >= 1 ? 'text-primary-600 font-medium' : 'text-neutral-500'}>
                            Personal
                        </span>
                        <span className={step >= 2 ? 'text-primary-600 font-medium' : 'text-neutral-500'}>
                            Document
                        </span>
                        <span className={step >= 3 ? 'text-primary-600 font-medium' : 'text-neutral-500'}>
                            Review
                        </span>
                        <span className={step >= 4 ? 'text-primary-600 font-medium' : 'text-neutral-500'}>
                            Encrypt
                        </span>
                    </div>
                </div>

                {/* Form Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>
                            {step === 1 && 'Personal Information'}
                            {step === 2 && 'Identity Document'}
                            {step === 3 && 'Review Your Information'}
                            {step === 4 && 'Encryption & Submission'}
                        </CardTitle>
                        <CardDescription>
                            {step === 1 && 'Enter your personal details'}
                            {step === 2 && 'Provide your identity document information'}
                            {step === 3 && 'Please verify all information is correct'}
                            {step === 4 && 'Encrypting your data with FHE...'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {step === 1 && renderStep1()}
                        {step === 2 && renderStep2()}
                        {step === 3 && renderStep3()}
                        {step === 4 && renderStep4()}
                    </CardContent>
                </Card>

            </div>
        </div>
    );
}
