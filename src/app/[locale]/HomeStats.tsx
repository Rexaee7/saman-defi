'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useReadContract } from 'wagmi';
import { formatEther } from 'viem';
import { 
  LIQUIDITY_POOL_ADDRESS, 
  LIQUIDITY_POOL_ABI,
  PET_TOKEN_ADDRESS,
  PET_TOKEN_ABI
} from '@/contracts';

export default function HomeStats({ locale }: { locale: string }) {
  const t = useTranslations('Home');

  // 1. Fetch Real ETH Reserve from Liquidity Pool
  const { data: reserveEth } = useReadContract({
    address: LIQUIDITY_POOL_ADDRESS,
    abi: LIQUIDITY_POOL_ABI,
    functionName: 'reserveEth',
  });

  // 2. Fetch Real PET Token Reserve from Liquidity Pool
  const { data: reservePet } = useReadContract({
    address: LIQUIDITY_POOL_ADDRESS,
    abi: LIQUIDITY_POOL_ABI,
    functionName: 'reservePet',
  });

  // 3. Fetch Total PET Token Supply across the entire DApp
  const { data: totalSupply } = useReadContract({
    address: PET_TOKEN_ADDRESS,
    abi: PET_TOKEN_ABI,
    functionName: 'totalSupply',
  });

  // Format Wei BigInts into clean human-readable strings
  const realTvlEth = reserveEth 
    ? Number(formatEther(reserveEth as bigint)).toLocaleString(undefined, { maximumFractionDigits: 2 }) 
    : '0.00';

  const realPetReserve = reservePet 
    ? Number(formatEther(reservePet as bigint)).toLocaleString(undefined, { maximumFractionDigits: 0 }) 
    : '0';

  const realTotalSupply = totalSupply 
    ? Number(formatEther(totalSupply as bigint)).toLocaleString(undefined, { maximumFractionDigits: 0 }) 
    : '0';

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 w-full max-w-6xl px-4 animate-in slide-in-from-bottom-12 fade-in duration-[1500ms] delay-300 fill-mode-backwards">
      
      {/* 1. Real TVL (ETH) */}
      <div className="glass-panel p-8 md:p-10 flex flex-col gap-3 group relative text-center md:text-left bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-lg">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full blur-[80px] opacity-0 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none"></div>
        <span className="text-slate-400 font-semibold tracking-wider uppercase text-xs md:text-sm">{t('tvl')}</span>
        <span className="text-3xl md:text-4xl font-black bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent drop-shadow-sm tracking-tight">
          {realTvlEth} <span className="text-xl text-cyan-400">ETH</span>
        </span>
        <span className="text-xs md:text-sm text-emerald-400 font-medium flex items-center gap-1.5 justify-center md:justify-start">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          {t('liveEth')}
        </span>
      </div>

      {/* 2. Real Pool PET Reserves */}
      <div className="glass-panel p-8 md:p-10 flex flex-col gap-3 group relative text-center md:text-left bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-lg">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full blur-[80px] opacity-0 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none"></div>
        <span className="text-slate-400 font-semibold tracking-wider uppercase text-xs md:text-sm">{t('petReserve')}</span>
        <span className="text-3xl md:text-4xl font-black bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent drop-shadow-sm tracking-tight">
          {realPetReserve} <span className="text-xl text-purple-400">PET</span>
        </span>
        <span className="text-xs md:text-sm text-purple-400 font-medium flex items-center gap-1.5 justify-center md:justify-start">
          <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
          {t('livePet')}
        </span>
      </div>

      {/* 3. Real PET Total Supply */}
      <div className="glass-panel p-8 md:p-10 flex flex-col gap-3 group relative text-center md:text-left bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-lg">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full blur-[80px] opacity-0 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none"></div>
        <span className="text-slate-400 font-semibold tracking-wider uppercase text-xs md:text-sm">{t('totalSupply')}</span>
        <span className="text-3xl md:text-4xl font-black bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent drop-shadow-sm tracking-tight">
          {realTotalSupply} <span className="text-xl text-emerald-400">PET</span>
        </span>
        <span className="text-xs md:text-sm text-emerald-400 font-medium flex items-center gap-1.5 justify-center md:justify-start">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          {t('liveSupply')}
        </span>
      </div>

    </div>
  );
}