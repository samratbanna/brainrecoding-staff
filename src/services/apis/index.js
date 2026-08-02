import { create } from "apisauce";
import { apiMonitor } from "./monitor";
import { showPlanLimitAlert } from "../../components/PlanLimitAlert";

// const BASE_URL = "https://api.coachuniverse.in/api/r1";
// const BASE_URL = "https://testapi.brainrecoding.in/api/r1";
// const BASE_URL = "http://localhost:4000/api/r1";
export const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/r1";

export const URIS = {
LOGIN_USER: "/auth/login",
  LOGOUT_USER: "/logout",
  SELLER: "/seller",
  GET_SELLER: "/seller/all",
  MEETING: "/meeting",
  GET_MEETING: "/liveMeeting/all",
  LECTURE: "/lecture",
  GET_LECTURE: "/uploadTemp/all",
  GET_LEADS: "/lead/seller/all",
  GET_STATES: "/app/states",
  CREATE_LEAD: "/lead",
  CREATE_PUBLIC_LEAD: "/lead/public",
  LEAD_FOLLOWUP: "/LeadFollowUp",
  GET_LEAD_FOLLOWUP: "/LeadFollowUp/all",
  GET_DASHBOARD: "lead/dashboard",
  GET_MEETING_LEAD: "/LeadFollowUp",
  GET_FOLLOWUP_LEAD: "/lead/followup-meeting",
  LEAD_CONVERT: "/lead/leadConvert",
  ADD_MEETING: "/liveMeeting",
  GET_TEAM: "staff/team",
  TEAM_DASHBOARD: "lead/team-dashboard",
  BULK_LEAD_ASSIGN: "/lead-assignments/bulk-assign",
  LEAD_ASSIGNMENT: "/lead-assignments",
  //
  STAFF_TOP_HEIRARCHY: "staff/top-hierarchy",
  STAFF_BOTTOM_HEIRARCHY: "staff/bottom-hierarchy",
  STAFF_INACTIVE: "staff/inactive",
  GET_ROLES: "role/all",
  // task
  TASK: "/tasks",
  ALL_TASK: "/tasks/all",
  // duplicate leads
  LEADS_BY_IDS: "/lead/by-ids",
  CALL_LOGS: "/CallLogs",
  ALL_CALL_LOGS: "/CallLogs/all",

  GET_STATE_LIST: "state/all",
  GET_DISTRICT_LIST: "district/all",
  GET_AREA_LIST: "area/all",

  // Employee Dashboard API endpoints
  EMPLOYEE_PERFORMANCE: "/employee-dashboard/staff-performance",
  EMPLOYEE_PERFORMANCE_MIX: "/employee-dashboard/performance-mix",
  EMPLOYEE_ACTIVITY_TIMELINE: "/employee-dashboard/activity-timeline",
  EMPLOYEE_LEAD_STATUS_SNAPSHOT: "/employee-dashboard/lead-status-snapshot",
  EMPLOYEE_SCORECARD: "/employee-dashboard/scorecard",
  EMPLOYEE_RECENT_LEAD_TIMELINE: "/employee-dashboard/recent-lead-timeline",

  // Custom Forms
  FORMS_VISIBLE: "/forms/visible",
  FORM: "/forms",

  // Form Share Links
  FORM_SHARE_LINKS: "/form-share-links",
  PUBLIC_FORM: "/public/forms",
};

let api = create({
  baseURL: BASE_URL,
  headers: {
    Accept: "application/json",
    "Cache-Control": "no-cache",
    "Content-Type": "application/json",
  },
  timeout: 15000,
});
api.addMonitor(apiMonitor);

api.axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    let originalRequest = error.config;
    let isunauth = error.response && error.response.status === 401;
    let isForbidden = error.response && error.response.status === 403;
    if (isForbidden) {
      let message = error.response?.data?.message || "";
      if (message.includes("Plan limit")) {
        showPlanLimitAlert();
      }
    }
    if (isunauth && !originalRequest._retry && !originalRequest.headers._retry) {
      originalRequest._retry = true;
    } else {
      return Promise.resolve(error);
    }
  }
);

export const setAuthorizationHeader = (access_token) => {
  if (!access_token) delete api.headers["Authorization"];
  else api.setHeader("Authorization", "Bearer " + access_token);
};

export const removeAuthorizationHeader = () => {
  delete api.headers["Authorization"];
};

export const setUserAgent = (info) => api.setHeader("device", info);

export { api as apiClient };
