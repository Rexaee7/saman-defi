'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useAccount, usePublicClient } from 'wagmi';
import { parseAbiItem } from 'viem';
import { 
  DAO_CONTRACT_ADDRESS, 
  PET_TOKEN_ADDRESS 
} from '@/contracts';

interface ActivityItem {
  type: string;
  hash: `0x${string}`;
  blockNumber: bigint;
  status: string;
}

export default function ActivityPage() {
  const t = useTranslations('Activity');
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();

  const [activities, setActivities] = React.useState<ActivityItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const fetchUserActivity = React.useCallback(async () => {
    if (!publicClient || !address) return;
    setIsLoading(true);

    try {
      const currentBlock = await publicClient.getBlockNumber();
      // Scan last 15,000 blocks (~2 days on Sepolia)
      const LOOKBACK = 9000n;
      const safeFromBlock = currentBlock > LOOKBACK ? currentBlock - LOOKBACK : 0n;

      // 1. Fetch DAO Votes cast by user
      const voteLogs = await publicClient.getLogs({
        address: DAO_CONTRACT_ADDRESS,
        event: parseAbiItem(
          'event VoteCast(address indexed voter, uint256 proposalId, uint8 support, uint256 weight, string reason)'
        ),
        args: { voter: address },
        fromBlock: safeFromBlock,
        toBlock: 'latest'
      });

      // 2. Fetch PET Token Transfers involving user
      const transferLogs = await publicClient.getLogs({
        address: PET_TOKEN_ADDRESS,
        event: parseAbiItem(
          'event Transfer(address indexed from, address indexed to, uint256 value)'
        ),
        fromBlock: safeFromBlock,
        toBlock: 'latest'
      });

      // 3. Fetch Token Approvals by user
      const approvalLogs = await publicClient.getLogs({
        address: PET_TOKEN_ADDRESS,
        event: parseAbiItem(
          'event Approval(address indexed owner, address indexed spender, uint256 value)'
        ),
        args: { owner: address },
        fromBlock: safeFromBlock,
        toBlock: 'latest'
      });

      // Process DAO Votes
      const voteItems: ActivityItem[] = voteLogs.map(log => ({
        type: t('typeVote'),
        hash: log.transactionHash,
        blockNumber: log.blockNumber,
        status: 'Success'
      }));

      // Process Transfers (Mint vs Normal Transfer)
      const userTransfers = transferLogs
        .filter(log => log.args.from?.toLowerCase() === address.toLowerCase() || log.args.to?.toLowerCase() === address.toLowerCase())
        .map(log => {
          const isMint = log.args.from === '0x0000000000000000000000000000000000000000';
          return {
            type: isMint ? t('typeMint') : t('typeTransfer'),
            hash: log.transactionHash,
            blockNumber: log.blockNumber,
            status: 'Success'
          };
        });

      // Process Approvals
      const approvalItems: ActivityItem[] = approvalLogs.map(log => ({
        type: t('typeApprove'),
        hash: log.transactionHash,
        blockNumber: log.blockNumber,
        status: 'Success'
      }));

      // Combine all events and deduplicate by tx hash
      const combined = [...voteItems, ...userTransfers, ...approvalItems];
      const uniqueMap = new Map<string, ActivityItem>();
      combined.forEach(item => uniqueMap.set(item.hash, item));

      // Sort by block number descending (newest first)
      const sorted = Array.from(uniqueMap.values()).sort(
        (a, b) => Number(b.blockNumber - a.blockNumber)
      );

      setActivities(sorted);
    } catch (err) {
      console.error('Failed to fetch user activity logs:', err);
    } finally {
      setIsLoading(false);
    }
  }, [publicClient, address, t]);

  React.useEffect(() => {
    if (isConnected && address) {
      fetchUserActivity();
    } else {
      setActivities([]);
    }
  }, [isConnected, address, fetchUserActivity]);

  if (!mounted) return null;

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 mt-8 max-w-5xl mx-auto px-4 pb-12">
      <div className="flex flex-col gap-1 border-b border-slate-800 pb-6">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">{t('title')}</h1>
        <p className="text-slate-400 text-sm">{t('subtitle')}</p>
      </div>

      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="grid grid-cols-4 p-4 border-b border-slate-800 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-950/50">
          <span>{t('type')}</span>
          <span>{t('txHash')}</span>
          <span>{t('status')}</span>
          <span>Block</span>
        </div>
        
        {!address ? (
          <div className="p-12 text-center text-slate-500 text-sm">{t('noTxs')}</div>
        ) : isLoading ? (
          <div className="p-12 text-center text-indigo-400 text-sm animate-pulse">{t('loadingTxs')}</div>
        ) : activities.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">{t('noTxs')}</div>
        ) : (
          <div className="flex flex-col divider-y divide-slate-800/40">
            {activities.map((tx) => (
              <div 
                key={tx.hash} 
                className="grid grid-cols-4 p-5 border-b border-slate-800/40 text-sm items-center hover:bg-slate-800/30 transition-colors"
              >
                <span className="font-semibold text-indigo-400">{tx.type}</span>
                
                {/* External link to Sepolia Etherscan */}
                <a 
                  href={`https://sepolia.etherscan.io/tx/${tx.hash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-slate-400 hover:text-indigo-300 underline underline-offset-4 transition-colors"
                >
                  {tx.hash.slice(0, 6)}...{tx.hash.slice(-4)}
                </a>

                <span className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-emerald-400 text-xs font-bold">{tx.status}</span>
                </span>

                <span className="text-slate-500 font-mono text-xs">#{tx.blockNumber.toString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}