import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { NewsArticle, UserPreferences } from "../backend";
import { useActor } from "./useActor";

export function useGetAllNewsArticles() {
  const { actor, isFetching } = useActor();
  return useQuery<NewsArticle[]>({
    queryKey: ["newsArticles"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllNewsArticles();
    },
    enabled: !!actor && !isFetching,
    staleTime: 60_000,
  });
}

export function useAddSampleArticles() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) return;
      await actor.addSampleArticles();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["newsArticles"] });
    },
  });
}

export function useGetUserPreferences() {
  const { actor, isFetching } = useActor();
  return useQuery<UserPreferences | null>({
    queryKey: ["userPreferences"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getUserPreferences();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateUserPreferences() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (prefs: UserPreferences) => {
      if (!actor) return;
      await actor.updateUserPreferences(prefs);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userPreferences"] });
    },
  });
}

export function useGetLastUpdatedTime() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["lastUpdated"],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      // Cast to access newly generated backend method
      return (actor as any).getLastUpdatedTime() as Promise<bigint>;
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 60_000,
  });
}

export function useRefreshNews() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) return;
      // Cast to access newly generated backend method
      await (actor as any).refreshNews();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["newsArticles"] });
      qc.invalidateQueries({ queryKey: ["lastUpdated"] });
    },
  });
}
