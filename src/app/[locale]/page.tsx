'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useReadContract } from 'wagmi';
import { formatEther } from 'viem';
import Link from 'next/link';
import { LIQUIDITY_POOL_ADDRESS, LIQUIDITY_POOL_ABI } from '@/contracts';

export default function HomeStats({ locale }: { locale: string }) {
  const t = useTranslations('Home');

  // Fetch real reserve ETH from the Liquidity Pool
  const { data: reserveEth } = useReadContract({
    address: LIQUIDITY_POOL_ADDRESS,
    abi: LIQUIDITY_POOL_ABI,
    functionName: 'reserveEth',
  });

  // Parse real data (Fallback to '0' if loading)
  const realTvlEth = reserveEth ? Number(formatEther(reserveEth as bigint)).toFixed(2) : '0.00';

  return (
    <div className='flex items-center flex-col my-3'>
      {/* Hero Section */}
      <div className="relative flex flex-col items-center text-center gap-6 max-w-4xl w-full z-10 animate-in slide-in-from-bottom-8 fade-in duration-[1200ms]">
        
        {/* Decorative Badge */}
        <div className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-cyan-300 text-xs font-bold tracking-widest uppercase mb-4 shadow-[0_0_20px_rgba(56,189,248,0.2)]">
          V1 Mainnet Live
        </div>

        <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[1.1]">
          <span className="bg-gradient-to-br from-white via-slate-200 to-slate-500 bg-clip-text text-transparent">
            {t('heroTitle')}
          </span>
        </h1>
        <p className="mb-8 text-lg md:text-2xl text-slate-400 max-w-2xl leading-relaxed mt-2 font-medium">
          {t('heroSub')}
        </p>
      </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 w-full max-w-6xl px-4 animate-in slide-in-from-bottom-12 fade-in duration-[1500ms] delay-300 fill-mode-backwards">
      {/* Real Blockchain Data (TVL) */}
      <div className="glass-panel p-8 md:p-10 flex flex-col gap-3 group relative text-center md:text-left bg-slate-900/40 border-slate-800 rounded-3xl overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full blur-[80px] opacity-0 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none"></div>
        <span className="text-slate-400 font-semibold tracking-wider uppercase text-xs md:text-sm">{t('tvl')}</span>
        <span className="text-4xl md:text-5xl font-black bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent drop-shadow-sm tracking-tight">
          {realTvlEth} <span className="text-2xl text-cyan-500">ETH</span>
        </span>
        <span className="text-xs md:text-sm text-emerald-400 font-medium">Live On-Chain Data</span>
      </div>

      {/* Placeholder 2: Volume */}
      <div className="glass-panel p-8 md:p-10 flex flex-col gap-3 group relative text-center md:text-left bg-slate-900/40 border-slate-800 rounded-3xl overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full blur-[80px] opacity-0 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none"></div>
        <span className="text-slate-400 font-semibold tracking-wider uppercase text-xs md:text-sm">{t('volume')}</span>
        <span className="text-4xl md:text-5xl font-black bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent drop-shadow-sm tracking-tight">$5.1M</span>
        <span className="text-xs md:text-sm text-slate-500 font-medium">24h Total Swap Volume</span>
      </div>

      {/* Placeholder 3: Users */}
      <div className="glass-panel p-8 md:p-10 flex flex-col gap-3 group relative text-center md:text-left bg-slate-900/40 border-slate-800 rounded-3xl overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full blur-[80px] opacity-0 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none"></div>
        <span className="text-slate-400 font-semibold tracking-wider uppercase text-xs md:text-sm">{t('users')}</span>
        <span className="text-4xl md:text-5xl font-black bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent drop-shadow-sm tracking-tight">12.4K</span>
        <span className="text-xs md:text-sm text-slate-500 font-medium">Active Connected Wallets</span>
      </div>

    </div>
    
    </div>
  );
}