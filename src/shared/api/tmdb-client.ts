import "server-only";
import axios from "axios";
import { getTmdbApiKey } from "@/shared/config/env";

export const tmdbClient = axios.create({
  baseURL: "https://api.themoviedb.org/3",
  timeout: 10_000,
  headers: { Authorization: `Bearer ${getTmdbApiKey()}` },
});
