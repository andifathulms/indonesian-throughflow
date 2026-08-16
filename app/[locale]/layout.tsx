import { notFound } from 'next/navigation';
import { LOCALES, isLocale } from '../../lib/i18n/dictionary';
import { LocaleProvider } from '../../components/LocaleProvider';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();

  return <LocaleProvider locale={params.locale}>{children}</LocaleProvider>;
}
