import { useMutation, useQuery } from "@tanstack/react-query";
import { URIS, apiClient } from "./apis";

export function useGetTopHeirarchy(payload, enabled) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: ["topHeirarchy", "all", payload],
    queryFn: async () => {
      const res = await apiClient.get(URIS.STAFF_TOP_HEIRARCHY, payload);
      if (res.ok) {
        return res.data;
      } else {
        throw res.data;
      }
    },
    enabled,
    retry: false,
    refetchOnReconnect: true,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
  return { ...rest, isFetched, fetchStatus };
}

export function useStaffList(payload, enabled) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: ["allStaffList", "all", payload],
    queryFn: async () => {
      const res = await apiClient.get(URIS.GET_SELLER, payload);
      if (res.ok) {
        return res.data;
      } else {
        throw res.data;
      }
    },
    enabled,
    retry: false,
    refetchOnReconnect: true,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
  return { ...rest, isFetched, fetchStatus };
}

export function useGetBottomHeirarchy(payload, enabled) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: ["bottomHeirarchy", "all", payload],
    queryFn: async () => {
      const res = await apiClient.get(URIS.STAFF_BOTTOM_HEIRARCHY, payload);
      if (res.ok) {
        return res.data;
      } else {
        throw res.data;
      }
    },
    enabled,
    retry: false,
    refetchOnReconnect: true,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
  return { ...rest, isFetched, fetchStatus };
}

export function useGetRoles() {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: ["allRoles"],
    queryFn: async () => {
      const res = await apiClient.get(URIS.GET_ROLES);
      if (res.ok) {
        return res.data;
      } else {
        throw res.data;
      }
    },
    retry: false,
    refetchOnReconnect: true,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
  return { ...rest, isFetched, fetchStatus };
}

// Public lookup used on the shareable lead-capture form to greet the
// visitor with the referring staff member's name & organization.
export function useGetPublicStaffProfile(staffId, enabled = true) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: ["publicStaffProfile", staffId],
    queryFn: async () => {
      const res = await apiClient.get(URIS.SELLER, { id: staffId });
      if (res.ok) {
        return res.data;
      } else {
        throw res.data;
      }
    },
    enabled: enabled && !!staffId,
    retry: false,
    refetchOnReconnect: false,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  });
  return { ...rest, isFetched, fetchStatus };
}

export function useInActiveStaff(config) {
  return useMutation({
    mutationFn: async (payload) => {
      const response = await apiClient.patch(URIS.STAFF_INACTIVE, payload);
      if (response.ok) {
        return response.data;
      }
      throw response.data;
    },
    ...config,
  });
}

