import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionView } from "@/components/CollectionView";
import { getCollection, tagCollections } from "@/lib/collections";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return tagCollections.map((collection) => ({ tag: collection.slug }));
}

type PageProps = { params: Promise<{ tag: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const collection = getCollection("tag", (await params).tag);
  if (!collection) return { title: "Topic not found" };
  return pageMetadata({
    path: collection.path,
    title: collection.metaTitle,
    description: collection.summary,
  });
}

export default async function TagPage({ params }: PageProps) {
  const collection = getCollection("tag", (await params).tag);
  if (!collection) notFound();
  return <CollectionView collection={collection} />;
}
