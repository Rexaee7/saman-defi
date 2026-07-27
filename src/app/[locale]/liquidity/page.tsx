'use client';

import * as React from 'react';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useReadContract, useWriteContract, useAccount } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { 
  LIQUIDITY_POOL_ADDRESS, 
  LIQUIDITY_POOL_ABI, 
  PET_TOKEN_ADDRESS, 
  ERC20_ABI 
} from '@/contracts';

export default function LiquidityPage() { 
  const t = useTranslations('Liquidity');
  
  const { address, isConnected } = useAccount();
  const [ethAmount, setEthAmount] = useState('');
  const [tokenAmount, setTokenAmount] = useState('');

  const { data: userShares, isLoading: loadingShares, refetch: refetchShares } = useReadContract({
    address: LIQUIDITY_POOL_ADDRESS,
    abi: LIQUIDITY_POOL_ABI,
    functionName: 'shares',
    args: address ? [address] : undefined,
    query: { enabled: !!address }
  });

  const { data: totalPoolShares } = useReadContract({
    address: LIQUIDITY_POOL_ADDRESS,
    abi: LIQUIDITY_POOL_ABI,
    functionName: 'totalShares',
  });

  const { data: globalReserveToken } = useReadContract({
    address: LIQUIDITY_POOL_ADDRESS,
    abi: LIQUIDITY_POOL_ABI,
    functionName: 'reserveToken',
  });

  const { data: globalReserveEth } = useReadContract({
    address: LIQUIDITY_POOL_ADDRESS,
    abi: LIQUIDITY_POOL_ABI,
    functionName: 'reserveEth',
  });

  const { data: tokenAllowance, refetch: refetchAllowance } = useReadContract({
    address: PET_TOKEN_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: address ? [address, LIQUIDITY_POOL_ADDRESS] : undefined,
    query: { enabled: !!address }
  });

  const { writeContract: writeApprove, isPending: isApproving } = useWriteContract();
  const { writeContract: writeAddLiquidity, isPending: isAdding } = useWriteContract();

  const handleApprove = () => {
    if (!isConnected || !tokenAmount) return;
    writeApprove({
      address: PET_TOKEN_ADDRESS,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [LIQUIDITY_POOL_ADDRESS, parseEther(tokenAmount)],
    }, {
      onSuccess: () => {
        setTimeout(() => refetchAllowance(), 2000);
      }
    });
  };

  const handleAddLiquidity = () => {
    if (!isConnected || !ethAmount || !tokenAmount) return;
    writeAddLiquidity({
      address: LIQUIDITY_POOL_ADDRESS,
      abi: LIQUIDITY_POOL_ABI,
      functionName: 'addLiquidity',
      args: [parseEther(tokenAmount)],
      value: parseEther(ethAmount),
    }, {
      onSuccess: () => {
        setEthAmount('');
        setTokenAmount('');
        setTimeout(() => {
          refetchShares();
          refetchAllowance();
        }, 2000);
      }
    });
  };

  const myShares = userShares ? BigInt(userShares as bigint) : 0n;
  const displayShares = formatEther(myShares);
  const totalSharesGlobal = totalPoolShares ? BigInt(totalPoolShares as bigint) : 0n;
  const reserveTok = globalReserveToken ? BigInt(globalReserveToken as bigint) : 0n;
  const reserveEthVal = globalReserveEth ? BigInt(globalReserveEth as bigint) : 0n;

  let poolOwnershipPercentage = 0;
  if (totalSharesGlobal > 0n && myShares > 0n) {
    poolOwnershipPercentage = Number((myShares * 10000n) / totalSharesGlobal) / 100;
  }

  let myOwnedToken = '0.00';
  let myOwnedEth = '0.00';
  if (totalSharesGlobal > 0n) {
    myOwnedToken = formatEther((myShares * reserveTok) / totalSharesGlobal);
    myOwnedEth = formatEther((myShares * reserveEthVal) / totalSharesGlobal);
  }

  const currentInputParsed = tokenAmount ? parseEther(tokenAmount) : 0n;
  const allowanceValue = tokenAllowance ? BigInt(tokenAllowance as bigint) : 0n;
  const needsApproval = currentInputParsed > 0n && allowanceValue < currentInputParsed;
  const strokeDashOffset = 251.2 - (251.2 * Math.min(poolOwnershipPercentage, 100)) / 100;

  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-8 max-w-6xl mx-auto px-4">
      
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <h1 className="text-4xl font-extrabold text-white tracking-tight">{t('title')}</h1>
        </div>
        <p className="text-slate-400 text-lg">{t('subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        
        <div className="glass-panel p-8 md:col-span-2 flex flex-col gap-6 bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-white tracking-wide">{t('provide')}</h2>
            <span className="text-xs text-indigo-400 font-medium px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">{t('engine')}</span>
          </div>
          
          <div className="flex flex-col gap-5">
            <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800/80 transition-all focus-within:border-indigo-500/50 flex justify-between items-center group">
              <div className="flex flex-col gap-1 w-full">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">{t('amount')}</span>
                <input 
                  type="number" 
                  placeholder="0.0" 
                  value={ethAmount}
                  onChange={(e) => setEthAmount(e.target.value)}
                  className="bg-transparent text-3xl font-bold text-white outline-none w-full placeholder-slate-700"
                />
              </div>
              <div className="flex items-center gap-2 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800">
                <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[10px] text-black font-bold">Ξ</div>
                <span className="text-white font-bold text-sm tracking-wide">ETH</span>
              </div>
            </div>

            <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800/80 transition-all focus-within:border-indigo-500/50 flex justify-between items-center group">
              <div className="flex flex-col gap-1 w-full">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">{t('amount')}</span>
                <input 
                  type="number" 
                  placeholder="0.0" 
                  value={tokenAmount}
                  onChange={(e) => setTokenAmount(e.target.value)}
                  className="bg-transparent text-3xl font-bold text-white outline-none w-full placeholder-slate-700"
                />
              </div>
              <div className="flex items-center gap-2 bg-indigo-950/50 px-4 py-2 rounded-xl border border-indigo-500/30">
                <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-[9px] text-white font-black">P</div>
                <span className="text-indigo-300 font-bold text-sm tracking-wide">PET</span>
              </div>
            </div>
          </div>

          <div className="mt-2">
            {needsApproval ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button 
                  onClick={handleApprove}
                  disabled={isApproving || !tokenAmount}
                  className="bg-white hover:bg-slate-100 text-slate-950 py-4 px-6 rounded-2xl font-bold transition-all disabled:opacity-40 shadow-xl flex items-center justify-center gap-2"
                >
                  {isApproving ? <span className="h-5 w-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" /> : t('step1')}
                </button>
                <button 
                  disabled={true}
                  className="bg-slate-800/50 text-slate-500 py-4 px-6 rounded-2xl font-bold cursor-not-allowed border border-slate-800"
                >
                  {t('step2')}
                </button>
              </div>
            ) : (
              <button 
                onClick={handleAddLiquidity}
                disabled={isAdding || !ethAmount || !tokenAmount}
                className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white py-4.5 px-6 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-500/10 disabled:opacity-40 flex items-center justify-center gap-2"
              >
                {isAdding ? <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : t('step2')}
              </button>
            )}
          </div>
        </div>

        <div className="glass-panel p-8 flex flex-col gap-6 bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden">
          <h2 className="text-xl font-semibold text-white tracking-wide">{t('analytics')}</h2>
          
          <div className="flex flex-col items-center justify-center py-4 bg-slate-950/40 rounded-2xl border border-slate-800/60 relative">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" stroke="#1e293b" strokeWidth="8" fill="transparent" />
              <circle 
                cx="50" cy="50" r="40" stroke="#6366f1" strokeWidth="8" fill="transparent" 
                strokeDasharray="251.2" strokeDashoffset={strokeDashOffset} strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-white">{poolOwnershipPercentage}%</span>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">{t('power')}</span>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-slate-800/60 pb-3.5">
              <span className="text-slate-400 text-sm font-medium">{t('minted')}</span>
              <span className="font-bold text-white text-base">
                {loadingShares ? <span className="h-4 w-12 bg-slate-800 animate-pulse rounded block"/> : Number(displayShares).toFixed(2)}
              </span>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{t('underlying')}</span>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/80 flex flex-col">
                  <span className="text-xs text-slate-400 font-medium mb-0.5">{t('pooledEth')}</span>
                  <span className="text-sm font-bold text-white truncate">{Number(myOwnedEth).toFixed(4)} Ξ</span>
                </div>
                <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/80 flex flex-col">
                  <span className="text-xs text-slate-400 font-medium mb-0.5">{t('pooledPet')}</span>
                  <span className="text-sm font-bold text-indigo-400 truncate">{Number(myOwnedToken).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-950/40 rounded-xl p-3.5 border border-slate-800 flex items-start gap-2.5">
            <span className="text-indigo-400 text-sm">💡</span>
            <p className="text-xs text-slate-400 leading-normal">{t('info')}</p>
          </div>
        </div>

      </div>
    </div>
  );
}