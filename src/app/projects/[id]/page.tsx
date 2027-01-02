import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Study } from '../../../components/Study';
import { pageOf, SUBJECTS, subjectOf } from '../../../lib/studies';

interface Props {
  params: Promise<{ id: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () => SUBJECTS.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const subject = subjectOf(id);
  if (!subject) return {};
  const title = `${subject.name}: how it is made`;
  const description = `${subject.does} What it is made with, how the parts fit together, and an honest word on where it stops.`;
  return { title, description, alternates: { canonical: pageOf(id) }, openGraph: { type: 'article', url: pageOf(id), siteName: 'SailorLabs', title, description } };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  if (!subjectOf(id)) notFound();
  return <Study id={id} />;
}
