import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { Vazirmatn, Inter } from 'next/font/google';
import '@rainbow-me/rainbowkit/styles.css'; 
import { Providers } from '../../Providers'; 
import { ConnectButton } from '@rainbow-me/rainbowkit'; 
import Link from 'next/link';
import '../globals.css';

// 1. Setup the Professional Web3 Fonts
const inter = Inter({ subsets: ['latin'], display: 'swap' });
const vazirmatn = Vazirmatn({ subsets: ['arabic'], display: 'swap' });

export const metadata = {
  title: 'Saman DeFi | Next-Gen Protocol',
  description: 'The premier Web3 lending and liquidity hub.',
  icons: {
    // You can save the SVG below as favicon.svg in your public folder!
    icon: '/favicon.svg',
  },
};

// 2. The Custom SVG Logo Component
const Logo = () => (
  <svg width="32" height="32" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_0_10px_rgba(56,189,248,0.8)]">
    <path d="M50 5L90 30V70L50 95L10 70V30L50 5Z" stroke="url(#paint0_linear)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M50 25L75 40V60L50 75L25 60V40L50 25Z" fill="url(#paint1_linear)"/>
    <defs>
      <linearGradient id="paint0_linear" x1="10" y1="5" x2="90" y2="95" gradientUnits="userSpaceOnUse">
        <stop stopColor="#38BDF8"/>
        <stop offset="1" stopColor="#818CF8"/>
      </linearGradient>
      <linearGradient id="paint1_linear" x1="25" y1="25" x2="75" y2="75" gradientUnits="userSpaceOnUse">
        <stop stopColor="#38BDF8" stopOpacity="0.8"/>
        <stop offset="1" stopColor="#6366F1" stopOpacity="0.8"/>
      </linearGradient>
    </defs>
  </svg>
);

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>; 
}) {
  const { locale } = await params; 
  const messages = await getMessages();
  const t = await getTranslations('Navigation');
  
  const direction = locale === 'fa' ? 'rtl' : 'ltr';
  const toggleLang = locale === 'en' ? 'fa' : 'en';
  
  // Conditionally apply the correct font based on language
  const fontClass = locale === 'fa' ? vazirmatn.className : inter.className;

  return (
    <html lang={locale} dir={direction}>
      <body className={`${fontClass} antialiased selection:bg-purple-500/30 bg-[#030308] text-white overflow-x-hidden`}>        <Providers>
          <NextIntlClientProvider messages={messages}>
          
            <div className="relative flex flex-col min-h-screen w-full">              
              {/* DESKTOP TOP NAVIGATION */}
              <nav className="hidden md:block fixed top-0 left-0 w-full z-50 p-6 pointer-events-none">
                <div className="max-w-7xl mx-auto glass-panel px-6 py-4 flex justify-between items-center pointer-events-auto bg-[#030308]/60 backdrop-blur-xl border border-white/5 rounded-2xl shadow-xl">
                  
                  <Link href={`/${locale}`} className="flex items-center gap-3 hover:scale-105 transition-transform">
                    <Logo />
                    <span className="text-2xl font-black bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
                      {t('title')}
                    </span>
                  </Link>

                  <div className="flex gap-8 text-sm font-semibold text-slate-400">
                    <Link href={`/${locale}/liquidity`} className="hover:text-cyan-400 transition-colors">{t('liquidity')}</Link>
                    <Link href={`/${locale}/loans`} className="hover:text-cyan-400 transition-colors">{t('loans')}</Link>
                    <Link href={`/${locale}/governance`} className="hover:text-cyan-400 transition-colors">{t('vote')}</Link>
                    <Link href={`/${locale}/activity`} className="hover:text-cyan-400 transition-colors">{t('activity')}</Link>
                    <Link href={`/${locale}/portfolio`} className="hover:text-cyan-400 transition-colors">{t('portfolio')}</Link>
                    <Link href={`/${locale}/faucet`} className="hover:text-cyan-400 transition-colors">{t('faucet')}</Link>
                  </div>

                  <div className="flex items-center gap-4">
                    <Link href={`/${toggleLang}`} className="text-xs font-bold text-slate-300 hover:text-white transition bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2 hover:bg-slate-700 uppercase">
                      {locale === 'en' ? 'FA' : 'EN'}
                    </Link>
                    <ConnectButton />
                  </div>
                </div>
              </nav>

              {/* MOBILE TOP NAV (Logo & Connect Wallet only) */}
              <nav className="md:hidden w-full p-4 flex justify-between items-center z-50 bg-[#030308]/80 backdrop-blur-md border-b border-white/5 fixed top-0">
                <Link href={`/${locale}`} className="flex items-center gap-2">
                  <div className="scale-75"><Logo /></div>
                  <span className="text-lg font-black bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
                    {t('title')}
                  </span>
                </Link>
                <ConnectButton accountStatus="avatar" chainStatus="icon" showBalance={false} />
              </nav>

              {/* MAIN CONTENT AREA */}
              <main className="pt-24 md:pt-40 pb-32 md:pb-16 px-4 md:px-8 max-w-7xl mx-auto min-h-screen flex flex-col w-full">
                {children}
              </main>

              {/* MOBILE BOTTOM DOCK */}
              <nav className="md:hidden fixed bottom-6 left-4 right-4 z-50 max-w-md mx-auto">
                <div className="glass-panel px-6 py-4 flex justify-between items-center bg-[#030308]/90 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-2xl">
                  
                  <Link href={`/${locale}/liquidity`} className="flex flex-col items-center justify-center p-2 rounded-xl text-slate-400 hover:text-cyan-400 active:scale-95 transition-all">
                    <span className="text-2xl">💧</span>
                  </Link>
                  
                  <Link href={`/${locale}/loans`} className="flex flex-col items-center justify-center p-2 rounded-xl text-slate-400 hover:text-cyan-400 active:scale-95 transition-all">
                    <span className="text-2xl">🏦</span>
                  </Link>
                  
                  <div className="-mt-14 relative z-10">
                    <Link href={`/${locale}`} className="w-16 h-16 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white flex items-center justify-center shadow-[0_8px_25px_rgba(56,189,248,0.5)] text-2xl border-4 border-[#030308]">
                      ⚡
                    </Link>
                  </div>

                  <Link href={`/${locale}/governance`} className="flex flex-col items-center justify-center p-2 rounded-xl text-slate-400 hover:text-cyan-400 active:scale-95 transition-all">
                    <span className="text-2xl">⚖️</span>
                  </Link>
                  
                  <Link href={`/${toggleLang}`} className="flex flex-col items-center justify-center p-2 rounded-xl text-slate-300 font-black text-sm hover:text-white transition-all uppercase">
                    {locale === 'en' ? 'FA' : 'EN'}
                  </Link>
                  
                </div>
              </nav>

            </div>
          </NextIntlClientProvider>
        </Providers>
      </body>
    </html>
  );
}