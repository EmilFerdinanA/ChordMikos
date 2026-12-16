import { IResponse } from "@/common/type";
import { ISong } from "./song.type";

const API_URL = process.env.API_URL;

export const SongService = {
  getList: async (): Promise<IResponse<ISong[]>> => {
    const response = await fetch(`${API_URL}/songs`);
    return await response.json();
  },
  getBySlug: async (slug: string) => {
    const response = await fetch(`${API_URL}/songs/${slug}`);
    return await response.json();
  },
};
