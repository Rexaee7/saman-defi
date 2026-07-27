'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  useReadContract, 
  useWriteContract, 
  useAccount, 
  useWaitForTransactionReceipt,
  usePublicClient
} from 'wagmi';
import { formatEther, parseAbiItem } from 'viem';
import { DAO_CONTRACT_ADDRESS, PET_TOKEN_ADDRESS, DAO_ABI } from '@/contracts';

// ==========================================
// 1. ISOLATED PROPOSAL CARD COMPONENT
// ==========================================
function ProposalCard({ proposal, t }: { proposal: { id: bigint, desc: string }, t: any }) {
  const { address, isConnected } = useAccount();

  // Read Votes
  const { data: voteData, isLoading: isLoadingVotes, refetch: refetchVotes } = useReadContract({
    address: DAO_CONTRACT_ADDRESS,
    abi: DAO_ABI,
    functionName: 'proposalVotes',
    args: [proposal.id],
    query: { enabled: !!isConnected }
  });

  // Read if user has already voted
  const { data: hasVoted, refetch: refetchHasVoted } = useReadContract({
    address: DAO_CONTRACT_ADDRESS,
    abi: DAO_ABI,
    functionName: 'hasVoted',
    args: address ? [proposal.id, address] : undefined,
    query: { enabled: !!isConnected && !!address }
  });

  // Write Contract
  const { data: txHash, writeContract, isPending: isWalletPending, error: writeError } = useWriteContract();
  
  const { isLoading: isMining, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash: txHash });

  React.useEffect(() => {
    if (isConfirmed) {
      refetchVotes();
      refetchHasVoted();
    }
  }, [isConfirmed, refetchVotes, refetchHasVoted]);

  const rawFor = voteData ? BigInt((voteData as any)[1]) : 0n;
  const humanReadableVotes = Number(formatEther(rawFor)).toLocaleString(undefined, { maximumFractionDigits: 0 });

  const handleVoteAction = () => {
    if (!isConnected || hasVoted) return;
    writeContract({
      address: DAO_CONTRACT_ADDRESS,
      abi: DAO_ABI,
      functionName: 'castVote',
      args: [proposal.id, 1], // 1 = Agree
    });
  };

  let errorMessage = "";
  if (writeError) {
    if (writeError.message.includes("already cast") || writeError.message.includes("GovernorVoteAlreadyCast")) {
      errorMessage = t('errorAlreadyVoted');
    } else {
      errorMessage = writeError.message.split('\n')[0];
    }
  }

  // Button State Logic
  let voteButtonText = t('btnVote');
  if (hasVoted) voteButtonText = t('alreadyVotedBtn');
  else if (isWalletPending) voteButtonText = t('btnConfirming');
  else if (isMining) voteButtonText = t('btnMining');
  else if (isConfirmed) voteButtonText = t('btnSuccess');

  const isButtonDisabled = hasVoted || isWalletPending || isMining || isConfirmed || !isConnected;

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 flex flex-col gap-6 transition-all hover:border-slate-700">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <span className="w-fit bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase">
            {t('active')}
          </span>
          <span className="text-xs text-slate-500 font-mono">ID: {proposal.id.toString().slice(0, 6)}...</span>
        </div>
        
        {/* Dynamic Title extraction (defaults to full text if no colon) */}
        <h3 className="text-2xl font-black text-white mt-2">
          {proposal.desc.includes(':') ? proposal.desc.split(':')[0] : 'رای گیری'}
        </h3>
        <p className="text-slate-400 text-sm">
          {proposal.desc.includes(':') ? proposal.desc.substring(proposal.desc.indexOf(':') + 1).trim() : proposal.desc}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-sm font-bold">
          <span className="text-emerald-400">{t('totalAgree')} {t('tokenWeight')}</span>
          <span className="text-white">{isLoadingVotes ? '...' : humanReadableVotes} PET</span>
        </div>
        <div className="h-4 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          <div className="h-full bg-emerald-500" style={{ width: '100%' }} />
        </div>
      </div>

      <div className="flex flex-col gap-3 mt-2">
        {errorMessage && (
          <div className="bg-red-950/40 border border-red-500/20 text-red-400 p-3 rounded-xl text-xs font-medium text-center">
            {errorMessage}
          </div>
        )}
        
        <button 
          onClick={handleVoteAction} 
          disabled={isButtonDisabled}
          className={`w-full font-bold py-4 rounded-xl transition-all shadow-lg ${
            hasVoted 
            ? 'bg-slate-800 text-emerald-500 border border-emerald-500/20' // Voted style
            : 'bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white' // Default style
          }`}
        >
          {voteButtonText}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// 2. MAIN GOVERNANCE PAGE COMPONENT
// ==========================================
export default function GovernancePage() { 
  const t = useTranslations('Governance');
  const { isConnected } = useAccount();
  const publicClient = usePublicClient();
  
  const [mounted, setMounted] = React.useState(false);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [proposalText, setProposalText] = React.useState("");
  const [proposals, setProposals] = React.useState<{id: bigint, desc: string}[]>([]);
  const [isLoadingProposals, setIsLoadingProposals] = React.useState(true);

  // Write Contract for CREATING Proposals
  const { data: txHashPropose, writeContract: writePropose, isPending: isProposingWallet } = useWriteContract();
  const { isLoading: isProposingMining, isSuccess: isProposingSuccess } = useWaitForTransactionReceipt({ hash: txHashPropose });

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch Proposals dynamically from blockchain logs
 // Fetch Proposals dynamically within allowed RPC range
const fetchProposals = React.useCallback(async () => {
  if (!publicClient) return;
  setIsLoadingProposals(true);
  try {
    // 1. Get the latest block from the network
    const currentBlock = await publicClient.getBlockNumber();
    
    // 2. Look back max 9,000 blocks to stay under Thirdweb's 10,000 limit
    // (Or replace with your EXACT deployment block if deployed recently)
    const LOOKBACK_BLOCKS = 9000n;
    const safeFromBlock = currentBlock > LOOKBACK_BLOCKS ? currentBlock - LOOKBACK_BLOCKS : 0n;

    const logs = await publicClient.getLogs({
      address: DAO_CONTRACT_ADDRESS,
      event: parseAbiItem(
        'event ProposalCreated(uint256 proposalId, address proposer, address[] targets, uint256[] values, string[] signatures, bytes[] calldatas, uint256 startBlock, uint256 endBlock, string description)'
      ),
      fromBlock: safeFromBlock,
      toBlock: 'latest'
    });
    
    const fetchedProposals = logs.map(log => ({
      id: log.args.proposalId!,
      desc: log.args.description!
    })).reverse();
    
    setProposals(fetchedProposals);
  } catch (error) {
    console.error("Failed to fetch proposals:", error);
  }
  setIsLoadingProposals(false);
}, [publicClient]);

  // Initial fetch
  React.useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  // When a new proposal finishes mining, close modal and refresh list
  React.useEffect(() => {
    if (isProposingSuccess) {
      setIsModalOpen(false);
      setProposalText("");
      fetchProposals();
    }
  }, [isProposingSuccess, fetchProposals]);

  const handleCreateProposal = () => {
    if (!isConnected || !proposalText) return;
    writePropose({
      address: DAO_CONTRACT_ADDRESS,
      abi: DAO_ABI,
      functionName: 'propose',
      args: [[PET_TOKEN_ADDRESS], [0n], ["0x"], proposalText],
    });
  };

  if (!mounted) return null;

  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-6 duration-700 mt-8 max-w-4xl mx-auto px-4 pb-12">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-4xl font-extrabold text-white tracking-tight">{t('title')}</h1>
          <p className="text-slate-400 text-sm">{t('subtitle')}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-5 rounded-xl text-sm transition-all shadow-lg shadow-indigo-600/20"
        >
          {t('createPropBtn')}
        </button>
      </div>

      {/* DYNAMIC PROPOSALS LIST */}
      <div className="flex flex-col gap-6">
        {isLoadingProposals ? (
          <div className="p-12 text-center text-slate-500 border border-slate-800/50 border-dashed rounded-3xl bg-slate-900/20 animate-pulse">
            {t('loadingProps')}
          </div>
        ) : proposals.length === 0 ? (
          <div className="p-12 text-center text-slate-500 border border-slate-800/50 border-dashed rounded-3xl bg-slate-900/20">
            {t('noProps')}
          </div>
        ) : (
          proposals.map((prop) => (
            <ProposalCard key={prop.id.toString()} proposal={prop} t={t} />
          ))
        )}
      </div>

      {/* CREATE PROPOSAL MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-8 w-full max-w-lg shadow-2xl flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-bold text-white">{t('modalTitle')}</h2>
              <p className="text-sm text-slate-400">{t('modalDesc')}</p>
            </div>
            
            <input 
              type="text"
              placeholder={t('adminPlaceholder')}
              value={proposalText}
              onChange={(e) => setProposalText(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />

            <div className="flex gap-3 mt-2">
              <button 
                onClick={() => setIsModalOpen(false)}
                disabled={isProposingWallet || isProposingMining}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3.5 rounded-xl transition-all"
              >
                {t('cancel')}
              </button>
              <button 
                onClick={handleCreateProposal}
                disabled={isProposingWallet || isProposingMining || !proposalText || !isConnected}
                className="flex-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/50 disabled:text-indigo-400 text-white font-bold py-3.5 px-6 rounded-xl transition-all"
              >
                {isProposingMining ? t('btnMining') : isProposingWallet ? t('btnConfirming') : t('adminSubmit')}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}