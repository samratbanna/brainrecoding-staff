import { createStandaloneToast } from "@chakra-ui/react";

const { toast } = createStandaloneToast();

const PLAN_LIMIT_TOAST_ID = "plan-limit-alert";

export const showPlanLimitAlert = () => {
  if (toast.isActive(PLAN_LIMIT_TOAST_ID)) return;

  toast({
    id: PLAN_LIMIT_TOAST_ID,
    title: "Feature unavailable",
    description:
      "Feature unavailable — your organization's plan limit has been reached. Contact your admin.",
    status: "warning",
    duration: 5000,
    isClosable: true,
    position: "top",
  });
};
