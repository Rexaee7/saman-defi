'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useAccount, useBalance, useReadContract } from 'wagmi';
import { formatEther } from 'viem';
import { PET_TOKEN_ADDRESS, LIQUIDITY_POOL_ADDRESS, ERC20_ABI, LIQUIDITY_POOL_ABI } from '@/contracts';

export default function PortfolioPage() {
  const t = useTranslations('Portfolio');
  const { address, isConnected } = useAccount();

  // 1. Fetch Sepolia ETH Balance
  const { data: ethBalance } = useBalance({
    address,
  });

  // 2. Fetch PET Token Balance
  const { data: petBalance } = useReadContract({
    address: PET_TOKEN_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { enabled: !!address }
  });

  // 3. Fetch LP Shares
  const { data: lpShares } = useReadContract({
    address: LIQUIDITY_POOL_ADDRESS,
    abi: LIQUIDITY_POOL_ABI,
    functionName: 'shares',
    args: address ? [address] : undefined,
    query: { enabled: !!address }
  });

  const formattedPET = petBalance ? Number(formatEther(petBalance as bigint)).toFixed(2) : '0.00';
  const formattedLP = lpShares ? Number(formatEther(lpShares as bigint)).toFixed(2) : '0.00';
  const formattedETH = ethBalance ? Number(ethBalance.formatted).toFixed(4) : '0.0000';

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 mt-8 max-w-5xl mx-auto px-4">
      <div className="flex flex-col gap-1 border-b border-slate-800 pb-6">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">{t('title')}</h1>
        <p className="text-slate-400 text-sm">{t('subtitle')}</p>
      </div>

      {!isConnected ? (
        <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-3xl text-center text-slate-400">
          {t('noAssets')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-indigo-950/20 border border-indigo-500/20 rounded-3xl flex flex-col gap-2 shadow-lg shadow-indigo-500/5">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">{t('walletBalance')}</span>
            <div className="text-3xl font-black text-white">{formattedETH} <span className="text-sm font-medium text-slate-500">ETH</span></div>
          </div>

          <div className="p-6 bg-emerald-950/20 border border-emerald-500/20 rounded-3xl flex flex-col gap-2 shadow-lg shadow-emerald-500/5">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">{t('walletBalance')}</span>
            <div className="text-3xl font-black text-white">{formattedPET} <span className="text-sm font-medium text-slate-500">PET</span></div>
          </div>

          <div className="p-6 bg-cyan-950/20 border border-cyan-500/20 rounded-3xl flex flex-col gap-2 shadow-lg shadow-cyan-500/5">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">{t('staked')}</span>
            <div className="text-3xl font-black text-white">{formattedLP} <span className="text-sm font-medium text-slate-500">LP</span></div>
          </div>
        </div>
      )}
    </div>
  );
}