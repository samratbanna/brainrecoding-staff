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

// Submit a lead into a form
// payload shape: { formId, values: [{fieldKey, value}], staffId }
export function useCreateFormSubmission(config) {
  return useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post(URIS.FORM_SUBMISSIONS, payload);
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

// This staff member's form submissions, filterable by form
// params: { staffId, userRole, formId?, page, limit }
export function useGetMyFormSubmissions(params, enabled = true) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: ["formSubmissions", params],
    queryFn: async () => {
      const res = await apiClient.get(URIS.FORM_SUBMISSIONS, params);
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

// Update a form submission (status, staffId, telecallerId, stateManagerId, districtManagerId, ...)
export function useUpdateFormSubmission(config) {
  return useMutation({
    mutationFn: async ({ id, ...payload }) => {
      const res = await apiClient.patch(`${URIS.FORM_SUBMISSIONS}/${id}`, payload);
      if (res.ok) return res.data;
      throw res.data;
    },
    ...config,
  });
}

export function useConvertFormSubmission(config) {
  return useMutation({
    mutationFn: async ({ id, finalAmount }) => {
      const res = await apiClient.patch(`${URIS.FORM_SUBMISSIONS}/${id}/convert`, { finalAmount });
      if (res.ok) return res.data;
      throw res.data;
    },
    ...config,
  });
}

export function useAssignFormSubmissionStaff(config) {
  return useMutation({
    mutationFn: async ({ id, staffId, assignedBy, role }) => {
      const res = await apiClient.post(`${URIS.FORM_SUBMISSIONS}/${id}/assign-staff`, { staffId, assignedBy, role });
      if (res.ok) return res.data;
      throw res.data;
    },
    ...config,
  });
}

// ─── Form Leads tabs (Follow-ups / Meetings sub-tabs: Missed / Today / Upcoming) ──

export function useGetFollowUpFormLeads(params, enabled = true) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: [URIS.LEAD_FOLLOWUP, "form-lead", params],
    queryFn: async () => {
      const res = await apiClient.get(`${URIS.LEAD_FOLLOWUP}/form-lead`, params);
      if (res.ok) return res.data;
      throw res.data;
    },
    enabled,
  });
  return { ...rest, isFetched, fetchStatus };
}

export function useGetMeetingFormLeads(params, enabled = true) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: [URIS.ADD_MEETING, "form-lead", params],
    queryFn: async () => {
      const res = await apiClient.get(`${URIS.ADD_MEETING}/form-lead`, params);
      if (res.ok) return res.data;
      throw res.data;
    },
    enabled,
  });
  return { ...rest, isFetched, fetchStatus };
}

// ─── Follow-up / Meeting / Call Log / Collaborators, scoped by formSubmissionId ──
// These hit the same shared endpoints Lead uses (now dual-purpose on the backend).

export function useGetFormLeadFollowUps(formSubmissionId, enabled = true) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: [URIS.LEAD_FOLLOWUP, formSubmissionId],
    queryFn: async () => {
      const res = await apiClient.get(URIS.GET_LEAD_FOLLOWUP, { formSubmissionId });
      if (res.ok) return res.data;
      throw res.data;
    },
    enabled: !!formSubmissionId && enabled,
  });
  return { ...rest, isFetched, fetchStatus };
}

export function useAddFormLeadFollowUp(config) {
  return useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post(URIS.LEAD_FOLLOWUP, payload);
      if (res.ok) return res.data;
      throw res.data;
    },
    ...config,
  });
}

export function useGetFormLeadMeetings(formSubmissionId, enabled = true) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: [URIS.GET_MEETING, formSubmissionId],
    queryFn: async () => {
      const res = await apiClient.get(URIS.GET_MEETING, { formSubmissionId });
      if (res.ok) return res.data;
      throw res.data;
    },
    enabled: !!formSubmissionId && enabled,
  });
  return { ...rest, isFetched, fetchStatus };
}

export function useAddFormLeadMeeting(config) {
  return useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post(URIS.ADD_MEETING, payload);
      if (res.ok) return res.data;
      throw res.data;
    },
    ...config,
  });
}

export function useGetFormLeadCallLogs(formSubmissionId, enabled = true) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: [URIS.ALL_CALL_LOGS, formSubmissionId],
    queryFn: async () => {
      const res = await apiClient.get(URIS.ALL_CALL_LOGS, { formSubmissionId });
      if (res.ok) return res.data;
      throw res.data;
    },
    enabled: !!formSubmissionId && enabled,
  });
  return { ...rest, isFetched, fetchStatus };
}

export function useAddFormLeadCallLog(config) {
  return useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post(URIS.CALL_LOGS, payload);
      if (res.ok) return res.data;
      throw res.data;
    },
    ...config,
  });
}

export function useGetFormLeadCollaborators(formSubmissionId, enabled = true) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: [URIS.LEAD_ASSIGNMENT, formSubmissionId],
    queryFn: async () => {
      const res = await apiClient.get(URIS.LEAD_ASSIGNMENT, { formSubmissionId });
      if (res.ok) return res.data;
      throw res.data;
    },
    enabled: !!formSubmissionId && enabled,
  });
  return { ...rest, isFetched, fetchStatus };
}

export function useGetFormSubmissionStaff(id, enabled = true) {
  const { isFetched, fetchStatus, ...rest } = useQuery({
    queryKey: ["formSubmissionStaff", id],
    queryFn: async () => {
      const res = await apiClient.get(`${URIS.FORM_SUBMISSIONS}/${id}/staff`);
      if (res.ok) return res.data;
      throw res.data;
    },
    enabled: !!id && enabled,
  });
  return { ...rest, isFetched, fetchStatus };
}
