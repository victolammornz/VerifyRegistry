# VerifyRegistry Frontend

A privacy-first KYC verification platform frontend built with React, TypeScript, and FHE (Fully Homomorphic Encryption).

## 🚀 Features

- **Multi-Step KYC Submission**: User-friendly form with validation
- **FHE Encryption**: Client-side encryption using Zama's fhEVM
- **Web3 Integration**: Wagmi + RainbowKit for wallet connectivity
- **Real-Time Updates**: Live status monitoring via contract events
- **Admin Console**: Full management interface for contract owners
- **Responsive Design**: Mobile-first, works on all devices

## 📦 Tech Stack

- **Framework**: React 19 + TypeScript 5
- **Build Tool**: Vite 7
- **Styling**: TailwindCSS 3 + Radix UI
- **Web3**: Wagmi 2.x + Viem 2.x + RainbowKit 2.x
- **Forms**: React Hook Form + Zod validation
- **Notifications**: Sonner toasts
- **FHE SDK**: fhevmjs (loaded via CDN)

## 🛠️ Setup

### Prerequisites

- Node.js >= 18
- npm or yarn
- MetaMask or compatible Web3 wallet

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## ⚙️ Configuration

### 1. Update Contract Address

Edit `src/constants/contracts.ts` and replace the contract address:

```typescript
export const VERIFY_REGISTRY_ADDRESS = "0xYourDeployedContractAddress" as `0x${string}`;
```

### 2. WalletConnect Project ID

Get a project ID from [https://cloud.walletconnect.com](https://cloud.walletconnect.com) and update `src/lib/wagmi.ts`:

```typescript
projectId: 'YOUR_WALLET_CONNECT_PROJECT_ID',
```

### 3. FHE SDK

The FHE SDK is loaded from CDN in `index.html`. Make sure the script tag is present:

```html
<script src="https://cdn.jsdelivr.net/npm/fhevmjs@0.5.3/bundle/bundle.web.js"></script>
```

## 📁 Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui components
│   ├── layout/          # Header, Footer
│   └── ...
├── pages/
│   ├── landing.tsx      # Home page
│   ├── dashboard.tsx    # User dashboard
│   ├── submit.tsx       # KYC submission form
│   └── admin.tsx        # Admin console
├── hooks/
│   └── useVerifyRegistry.ts  # Contract interaction hooks
├── lib/
│   ├── wagmi.ts         # Wagmi config
│   ├── fhe.ts           # FHE SDK utilities
│   └── utils.ts         # Helper functions
├── constants/
│   └── contracts.ts     # Contract ABI & address
└── App.tsx              # Main app component
```

## 🎯 Usage

### For Users

1. **Connect Wallet**: Click "Connect Wallet" in the header
2. **Submit KYC**: Navigate to "Submit KYC"
   - Fill in personal information
   - Enter document details
   - Review and confirm
 - Data is encrypted in your browser
3. **Check Status**: View your verification status on the Dashboard

### For Admins (Contract Owners)

1. **Connect Wallet**: Must be the contract owner
2. **Navigate to Admin Console**: Link appears in header for owners
3. **Search User**: Enter a wallet address
4. **Review Submission**: View encrypted data handle
5. **Take Action**:
   - Approve: Grant KYC approval
   - Reject: Deny the submission
   - Clear: Remove user's data
   - Request Decryption: Initiate FHE decryption process

## 🔐 Security

- **Client-Side Encryption**: All KYC data is encrypted using FHE before leaving the user's browser
- **On-Chain Privacy**: Only encrypted ciphertext is stored on-chain
- **No Plain Text**: The contract and frontend never see unencrypted user data
- **Access Control**: Only contract owner can access admin functions

## 🌐 Supported Networks

- Sepolia Testnet (default)

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🐛 Troubleshooting

### FHE SDK Not Available

If you see "FHE SDK not loaded", refresh the page to ensure the CDN script has loaded.

### Transaction Reverted: NotOwner

Make sure you're connected with the wallet that deployed the contract (contract owner).

### Build Errors

Clear node_modules and reinstall:
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📄 License

MIT

## 🤝 Contributing

Contributions welcome! Please open an issue or PR.
