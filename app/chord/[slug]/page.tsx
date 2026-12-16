import { SITE_URL } from "@/common/contant";
import SongViewer from "@/components/SongViewer";
import { SongService } from "@/service/song.service";
import { Metadata } from "next";
import { notFound } from "next/navigation";

type IProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: IProps): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await SongService.getBySlug(slug);

  if (!data) {
    return { title: "Chord tidak ditemukan" };
  }

  const title = `Chord ${data.artist.name} - ${data.title}`;
  const description = `Chord gitar dan lirik ${data.title} dari ${data.artist}${
    data.originalKey ? `, nada dasar ${data.originalKey}` : ""
  }.`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `${SITE_URL}/chord/${data.slug}` },
  };
}

export default async function Page({ params }: IProps) {
  const { slug } = await params;
  const { data } = await SongService.getBySlug(slug);

  if (!data) notFound();

  return <SongViewer key={data.slug} song={data} />;
}
