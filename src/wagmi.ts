// Import the specific wallets you want to support
import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { 
  rabbyWallet, 
  metaMaskWallet, 
  walletConnectWallet 
} from '@rainbow-me/rainbowkit/wallets';
import { sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'Gitnest',
  projectId: 'fbd58b7689e72371060a69eea51ecd89', // Keep your existing project ID
  chains: [sepolia],
  // Explicitly define the wallet list to include Rabby
  wallets: [
    {
      groupName: 'Recommended',
      wallets: [rabbyWallet, metaMaskWallet, walletConnectWallet],
    },
  ],
});