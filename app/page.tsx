import { SITE_NAME } from "@/common/contant";
import SongList from "@/components/SongList";
import { SongService } from "@/service/song.service";
import { Suspense } from "react";

export default function Home() {
  return (
    <div className="px-4 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">{SITE_NAME}</h1>

      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Cari lagu, buka chord, transpose, lalu main.
      </p>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Chord Terbaru</h2>

        <Suspense
          fallback={<p className="mt-3 text-zinc-500">Memuat list lagu...</p>}
        >
          <LatestSongs />
        </Suspense>
      </section>
    </div>
  );
}

async function LatestSongs() {
  const { data } = await SongService.getList();

  return (
    <div className="mt-3">
      <SongList songs={data} />
    </div>
  );
}
