import { useMutation, useQuery } from "@tanstack/react-query";
import { URIS, apiClient } from "./apis";

// Forms visible to the logged-in staff member
export function useGetVisibleForms(staffId, userRole, enabled = true) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: ["forms", "visible", staffId, userRole],
    queryFn: async () => {
      const res = await apiClient.get(URIS.FORMS_VISIBLE, { staffId, userRole });
      if (res.ok) {
        return res.data;
      } else {
        throw res.data;
      }
    },
    enabled: enabled && !!staffId,
    retry: false,
    refetchOnReconnect: true,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
  return { ...rest, isFetched, fetchStatus };
}

// Single form (to read its fields[] for rendering)
export function useGetForm(formId, enabled = true) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: ["form", formId],
    queryFn: async () => {
      const res = await apiClient.get(`${URIS.FORM}/${formId}`);
      if (res.ok) {
        return res.data;
      } else {
        throw res.data;
      }
    },
    enabled: enabled && !!formId,
    retry: false,
    refetchOnReconnect: true,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
  return { ...rest, isFetched, fetchStatus };
}

// Submit a form manually (fill-in-yourself flow) — creates a real Lead.
// payload shape: { formId, values: [{fieldKey, value}], staffId }
export function useSubmitForm(config) {
  return useMutation({
    mutationFn: async ({ formId, ...payload }) => {
      const res = await apiClient.post(`${URIS.FORM}/${formId}/submit`, payload);
      if (res.ok) {
        return res.data;
      }
      throw res.data;
    },
    ...config,
  });
}

// Existing share links for a form
export function useGetShareLinks(formId, enabled = true) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: ["formShareLinks", formId],
    queryFn: async () => {
      const res = await apiClient.get(URIS.FORM_SHARE_LINKS, { formId });
      if (res.ok) {
        return res.data;
      } else {
        throw res.data;
      }
    },
    enabled: enabled && !!formId,
    retry: false,
    refetchOnReconnect: true,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
  return { ...rest, isFetched, fetchStatus };
}

// Generate a new share link. payload: { formId, staffId?, label? }
export function useCreateShareLink(config) {
  return useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post(URIS.FORM_SHARE_LINKS, payload);
      if (res.ok) return res.data;
      throw res.data;
    },
    ...config,
  });
}

// Revoke / reactivate a share link. payload: { id, isActive }
export function useToggleShareLink(config) {
  return useMutation({
    mutationFn: async ({ id, isActive }) => {
      const res = await apiClient.patch(`${URIS.FORM_SHARE_LINKS}/${id}`, { isActive });
      if (res.ok) return res.data;
      throw res.data;
    },
    ...config,
  });
}

// Public form fetch by share token (no auth)
export function useGetPublicForm(token, enabled = true) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: ["publicForm", token],
    queryFn: async () => {
      const res = await apiClient.get(`${URIS.PUBLIC_FORM}/${token}`);
      if (res.ok) {
        return res.data;
      } else {
        throw res.data;
      }
    },
    enabled: enabled && !!token,
    retry: false,
  });
  return { ...rest, isFetched, fetchStatus };
}

// Public form submit by share token (no auth). payload: { token, values }
export function useSubmitPublicForm(config) {
  return useMutation({
    mutationFn: async ({ token, values }) => {
      const res = await apiClient.post(`${URIS.PUBLIC_FORM}/${token}/submit`, { values });
      if (res.ok) return res.data;
      throw res.data;
    },
    ...config,
  });
}

