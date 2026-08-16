import { isLocale } from '../../../lib/i18n/dictionary';
import { notFound } from 'next/navigation';
import { ArusExperience } from '../../../components/field/ArusExperience';

export default function ArusPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  return <ArusExperience locale={params.locale} />;
}
