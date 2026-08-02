import { useMutation, useQuery } from "@tanstack/react-query";
import { URIS, apiClient } from "./apis";

export function useAssignMultipleCollaborator(config) {
  return useMutation({
    mutationFn: async (payload) => {
      const response = await apiClient.post(URIS.BULK_LEAD_ASSIGN, payload);
      if (response.ok) {
        return response.data;
      }
      throw response.data;
    },
    ...config,
  });
}

export function useGetLeadColloborator(config) {
  return useMutation({
    mutationFn: async (payload) => {
      const response = await apiClient.get(URIS.LEAD_ASSIGNMENT, payload);
      if (response.ok) {
        return response.data;
      }
      throw response.data;
    },
    ...config,
  });
}

export function useGetLeadsByIds(ids, enabled = true) {
  return useQuery({
    queryKey: [URIS.LEADS_BY_IDS, ids],
    queryFn: async () => {
      const res = await apiClient.get(URIS.LEADS_BY_IDS, {
        ids: (ids || []).join(","),
      });
      if (res.ok) return res.data;
      throw res.data;
    },
    enabled: !!(ids && ids.length) && enabled,
  });
}

