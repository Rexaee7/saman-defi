'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { 
  LENDING_PROTOCOL_ADDRESS, 
  LENDING_PROTOCOL_ABI,
  PET_TOKEN_ADDRESS,
  ERC20_ABI
} from '@/contracts';

const formatNum = (rawBigInt: bigint) => {
  const formattedString = formatEther(rawBigInt);
  return Number(formattedString).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export default function LoansPage() {
  const t = useTranslations('Loans');
  const { address, isConnected } = useAccount();
  const [depositAmount, setDepositAmount] = useState('');
  const [borrowAmount, setBorrowAmount] = useState('');
  const [repayAmount, setRepayAmount] = useState('');

  const { data: rawCollateral, refetch: refetchCol } = useReadContract({
    address: LENDING_PROTOCOL_ADDRESS,
    abi: LENDING_PROTOCOL_ABI,
    functionName: 'ethCollateral',
    args: address ? [address] : undefined,
    query: { enabled: !!address }
  });

  const { data: rawDebt, refetch: refetchDebt } = useReadContract({
    address: LENDING_PROTOCOL_ADDRESS,
    abi: LENDING_PROTOCOL_ABI,
    functionName: 'borrowedTokens',
    args: address ? [address] : undefined,
    query: { enabled: !!address }
  });

  const { data: tokenAllowance, refetch: refetchAllowance } = useReadContract({
    address: PET_TOKEN_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: address ? [address, LENDING_PROTOCOL_ADDRESS] : undefined,
    query: { enabled: !!address }
  });

  const collateralValue = rawCollateral ? BigInt(rawCollateral as bigint) : 0n;
  const debtValue = rawDebt ? BigInt(rawDebt as bigint) : 0n;
  const allowanceValue = tokenAllowance ? BigInt(tokenAllowance as bigint) : 0n;

  const maxBorrow = (collateralValue * 1000n * 100n) / 150n;
  const availableToBorrow = maxBorrow > debtValue ? maxBorrow - debtValue : 0n;
  
  const utilizationPercent = maxBorrow > 0n 
    ? Number((debtValue * 10000n) / maxBorrow) / 100 
    : 0;

  const needsApproveForRepay = repayAmount 
    ? allowanceValue < parseEther(repayAmount)
    : false;

  const { data: txHash, writeContract, isPending: isWalletPrompting } = useWriteContract();

  const { isLoading: isMining, isSuccess: isMined } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  useEffect(() => {
    if (isMined) {
      refetchCol();
      refetchDebt();
      refetchAllowance();
      setDepositAmount('');
      setBorrowAmount('');
      setRepayAmount('');
    }
  }, [isMined, refetchCol, refetchDebt, refetchAllowance]);

  const isBusy = isWalletPrompting || isMining;

  const handleDeposit = () => {
    if (!depositAmount) return;
    writeContract({
      address: LENDING_PROTOCOL_ADDRESS,
      abi: LENDING_PROTOCOL_ABI,
      functionName: 'depositCollateral',
      value: parseEther(depositAmount),
    });
  };

  const handleBorrow = () => {
    if (!borrowAmount) return;
    writeContract({
      address: LENDING_PROTOCOL_ADDRESS,
      abi: LENDING_PROTOCOL_ABI,
      functionName: 'borrow',
      args: [parseEther(borrowAmount)],
    });
  };

  const handleApproveRepay = () => {
    if (!repayAmount) return;
    writeContract({
      address: PET_TOKEN_ADDRESS,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [LENDING_PROTOCOL_ADDRESS, parseEther(repayAmount)],
    });
  };

  const handleRepay = () => {
    if (!repayAmount) return;
    writeContract({
      address: LENDING_PROTOCOL_ADDRESS,
      abi: LENDING_PROTOCOL_ABI,
      functionName: 'repay',
      args: [parseEther(repayAmount)],
    });
  };

  const handleWithdrawAll = () => {
    writeContract({
      address: LENDING_PROTOCOL_ADDRESS,
      abi: LENDING_PROTOCOL_ABI,
      functionName: 'withdrawCollateral',
      args: [collateralValue],
    });
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-6 duration-700 mt-8 max-w-5xl mx-auto px-4">
      
      <div className="flex flex-col gap-1 border-b border-slate-800 pb-6">
        <div className="flex items-center gap-4">
          <h1 className="text-4xl font-extrabold text-white tracking-tight">{t('title')}</h1>
          {isMining && (
            <span className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 animate-pulse">
              <span className="h-2 w-2 bg-indigo-400 rounded-full animate-ping" />
              {t('mining')}
            </span>
          )}
        </div>
        <p className="text-slate-400 text-sm">{t('subtitle')}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-4 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">{t('yourCol')}</span>
          <span className="text-2xl font-black text-white">{formatNum(collateralValue)} Ξ</span>
        </div>
        <div className="glass-panel p-4 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">{t('yourDebt')}</span>
          <span className="text-2xl font-black text-indigo-400">{formatNum(debtValue)} P</span>
        </div>
        <div className="glass-panel p-4 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">{t('avail')}</span>
          <span className="text-2xl font-black text-emerald-400">{formatNum(availableToBorrow)} P</span>
        </div>
        <div className="glass-panel p-4 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-rose-500/10 to-transparent" style={{ height: `${utilizationPercent}%`, bottom: 0, top: 'auto' }} />
          <span className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1 z-10">{t('ltv')}</span>
          <span className="text-2xl font-black text-white z-10">{utilizationPercent.toFixed(1)}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        
        <div className="glass-panel p-6 bg-slate-900/40 border border-slate-800 rounded-3xl flex flex-col gap-5 relative overflow-hidden">
          {isBusy && <div className="absolute inset-0 bg-slate-950/20 backdrop-blur-[1px] z-10" />}

          <h2 className="text-lg font-bold text-white flex justify-between">
            <span>{t('manageCol')}</span>
            <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-400">ETH</span>
          </h2>
          
          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800 flex justify-between items-center focus-within:border-indigo-500/40">
            <input 
              type="number" placeholder="0.00" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)}
              disabled={isBusy}
              className="bg-transparent text-2xl font-bold text-white outline-none w-full disabled:opacity-50"
            />
          </div>

          <div className="flex gap-3">
            <button 
              onClick={handleDeposit} disabled={!isConnected || isBusy || !depositAmount}
              className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3.5 rounded-xl text-sm transition-all disabled:opacity-40 relative"
            >
              {isBusy ? '...' : t('deposit')}
            </button>
            <button 
              onClick={handleWithdrawAll} disabled={!isConnected || isBusy || collateralValue === 0n || debtValue > 0n}
              className="w-full bg-slate-800/50 hover:bg-rose-900/40 text-rose-400 border border-slate-700 hover:border-rose-500/50 font-bold py-3.5 rounded-xl text-sm transition-all disabled:opacity-30"
            >
              {t('withdraw')}
            </button>
          </div>
          {debtValue > 0n && <p className="text-[10px] text-center text-rose-400/80">{t('warning')}</p>}
        </div>

        <div className="glass-panel p-6 bg-slate-900/40 border border-slate-800 rounded-3xl flex flex-col gap-5 relative overflow-hidden">
          {isBusy && <div className="absolute inset-0 bg-slate-950/20 backdrop-blur-[1px] z-10" />}

          <h2 className="text-lg font-bold text-white flex justify-between">
            <span>{t('creditLine')}</span>
            <span className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-1 rounded">PET</span>
          </h2>
          
          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800 flex flex-col gap-2 focus-within:border-indigo-500/40">
            <input 
              type="number" placeholder="0.00" value={borrowAmount} onChange={(e) => { setBorrowAmount(e.target.value); setRepayAmount(e.target.value); }}
              disabled={isBusy}
              className="bg-transparent text-2xl font-bold text-white outline-none w-full disabled:opacity-50"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={handleBorrow} disabled={!isConnected || isBusy || !borrowAmount || parseEther(borrowAmount) > availableToBorrow}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl text-sm transition-all disabled:opacity-40 shadow-lg shadow-indigo-500/20"
            >
              {isBusy ? '...' : t('borrow')}
            </button>
            
            {needsApproveForRepay ? (
              <button 
                onClick={handleApproveRepay} disabled={!isConnected || isBusy || !repayAmount}
                className="w-full bg-emerald-600/80 hover:bg-emerald-500 text-white font-bold py-3.5 rounded-xl text-sm transition-all disabled:opacity-40"
              >
                {isBusy ? '...' : t('approveRepay')}
              </button>
            ) : (
              <button 
                onClick={handleRepay} disabled={!isConnected || isBusy || !repayAmount || debtValue === 0n}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 rounded-xl text-sm transition-all disabled:opacity-40 shadow-lg shadow-emerald-500/20"
              >
                {isBusy ? '...' : t('repayLoan')}
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}