'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useAccount, useWriteContract } from 'wagmi';
import { parseEther } from 'viem';
import { PET_TOKEN_ADDRESS, ERC20_ABI } from '@/contracts';

export default function FaucetPage() {
  const t = useTranslations('Faucet');
  const { address, isConnected } = useAccount();
  const { writeContract, isPending, isSuccess } = useWriteContract();

  const handleMint = () => {
    if (!address) return;
    writeContract({
      address: PET_TOKEN_ADDRESS,
      abi: ERC20_ABI,
      functionName: 'mintFaucet',
      args: [address, parseEther('1000')],
    });
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 mt-8 max-w-3xl mx-auto px-4">
      <div className="flex flex-col gap-1 border-b border-slate-800 pb-6 text-center">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">{t('title')}</h1>
        <p className="text-slate-400 text-sm">{t('subtitle')}</p>
      </div>

      <div className="p-8 bg-slate-900/40 border border-slate-800 rounded-3xl flex flex-col items-center gap-6">
        <div className="bg-indigo-500/10 p-4 rounded-full">
          <div className="w-16 h-16 bg-indigo-500 rounded-full flex items-center justify-center text-2xl shadow-xl shadow-indigo-500/20">
            💧
          </div>
        </div>
        
        <div className="text-center flex flex-col gap-2">
          <h3 className="text-xl font-bold text-white">{t('claim')}</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            {t('info')}
          </p>
        </div>

        <button 
          onClick={handleMint}
          disabled={!isConnected || isPending || isSuccess}
          className="w-full md:w-auto px-10 py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 border disabled:border-slate-700 text-white font-bold rounded-xl transition-all shadow-lg text-sm"
        >
          {!isConnected 
            ? 'Connect Wallet' 
            : isPending 
            ? t('processing') 
            : isSuccess 
            ? t('success') 
            : t('claim')}
        </button>
      </div>
    </div>
  );
}