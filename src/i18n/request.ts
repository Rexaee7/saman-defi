import {notFound} from 'next/navigation';
import {getRequestConfig} from 'next-intl/server';

const locales = ['en', 'fa'];

export default getRequestConfig(async ({requestLocale}) => {
  // 1. Await the new requestLocale promise
  const locale = await requestLocale;

  // 2. Check if the locale exists and is valid
  if (!locale || !locales.includes(locale as any)) notFound();

  return {
    // 3. The latest next-intl requires you to explicitly return the locale here
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default
  };
});