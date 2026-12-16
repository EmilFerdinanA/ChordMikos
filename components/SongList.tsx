import { ISong } from "@/service/song.type";
import Link from "next/link";

interface IProps {
  songs: ISong[];
}

export default function SongList({ songs }: IProps) {
  return (
    <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
      {(songs ?? []).map((song) => (
        <li key={song.id}>
          <Link
            href={`/chord/${song.slug}`}
            className="flex min-w-0 items-baseline justify-between gap-3 py-3"
          >
            <span className="min-w-0">
              <span className="block truncate font-medium text-zinc-900 dark:text-zinc-50">
                {song.title}
              </span>
              <span className="block truncate text-sm text-zinc-600 dark:text-zinc-400">
                {song.artist.name}
              </span>
            </span>
            {song.originalKey ? (
              <span className="shrink-0 font-mono text-sm text-zinc-500 dark:text-zinc-400">
                {song.originalKey}
              </span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
