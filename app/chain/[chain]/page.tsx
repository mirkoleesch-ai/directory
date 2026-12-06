import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionView } from "@/components/CollectionView";
import { chainCollections, getCollection } from "@/lib/collections";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return chainCollections.map((collection) => ({ chain: collection.slug }));
}

type PageProps = { params: Promise<{ chain: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const collection = getCollection("chain", (await params).chain);
  if (!collection) return { title: "Chain not found" };
  return pageMetadata({
    path: collection.path,
    title: collection.metaTitle,
    description: collection.summary,
  });
}

export default async function ChainPage({ params }: PageProps) {
  const collection = getCollection("chain", (await params).chain);
  if (!collection) notFound();
  return <CollectionView collection={collection} />;
}
