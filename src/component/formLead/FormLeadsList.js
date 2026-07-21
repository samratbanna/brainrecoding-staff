import {
  Badge,
  Box,
  Heading,
  HStack,
  Input,
  Select,
  Table,
  TableContainer,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useDisclosure,
} from "@chakra-ui/react";
import { useState, useMemo, useEffect } from "react";
import { debounce, find, map } from "lodash";
import dayjs from "dayjs";
import { LEADSTATUS } from "@/constant";
import { useLoginStore } from "@/store/login";
import {
  useGetVisibleForms,
  useGetForm,
  useGetMyFormSubmissions,
  useGetFollowUpFormLeads,
  useGetMeetingFormLeads,
  useUpdateFormSubmission,
} from "@/services/form-builder.service";
import { LoadingContainer } from "@/common/LoadingContainer";
import { EmptyBox } from "@/common/EmptyBox";
import { Pagination } from "@/common/Pagination";
import { PageLimit } from "@/common/PageLimit";
import { ErrorAlert } from "@/utils/Helper";
import { FormLeadFollowUpModal } from "./FormLeadFollowUpModal";
import { FormLeadTimelineModal } from "./FormLeadTimelineModal";
import { FormLeadMeetingModal } from "./FormLeadMeetingModal";
import { FormLeadCallLogModal } from "./FormLeadCallLogModal";
import { FormLeadCollaboratorsModal } from "./FormLeadCollaboratorsModal";
import { ConvertFormLeadModal } from "./ConvertFormLeadModal";

const SOURCE_COLORS = {
  MANUAL: "gray",
  META_ADS: "blue",
  GOOGLE_SHEET: "green",
  WHATSAPP_FLOW: "purple",
};

export const FormLeadsList = ({ payload }) => {
  const { userData } = useLoginStore((s) => ({ userData: s.userData }));
  const [selectedFormId, setSelectedFormId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageLimit, setPageLimit] = useState(50);
  const [activeId, setActiveId] = useState(null);

  const [searchInputs, setSearchInputs] = useState({});
  const [filterValues, setFilterValues] = useState({});
  const [fieldSearch, setFieldSearch] = useState({});

  const followUpDialog = useDisclosure();
  const timelineDialog = useDisclosure();
  const meetingDialog = useDisclosure();
  const callLogDialog = useDisclosure();
  const collaboratorsDialog = useDisclosure();
  const convertDialog = useDisclosure();

  const { data: formsData } = useGetVisibleForms(userData?._id, userData?.role);
  const forms = formsData?.data || [];

  const { data: selectedForm } = useGetForm(selectedFormId, !!selectedFormId);
  const searchFields = (selectedForm?.data?.fields || []).filter((f) => f.searchFilterRole === "search");
  const filterFields = (selectedForm?.data?.fields || []).filter((f) => f.searchFilterRole === "filter");

  const debouncedSetFieldSearch = useMemo(() => debounce((next) => setFieldSearch(next), 400), []);
  useEffect(() => {
    debouncedSetFieldSearch(searchInputs);
    return () => debouncedSetFieldSearch.cancel();
  }, [searchInputs, debouncedSetFieldSearch]);

  // Mirrors LeadsList.js's _getLeads branching: Follow-ups/Meetings tabs have their
  // own "Missed/Today/Upcoming" sub-tabs backed by the LeadFollowUp/LiveMeeting
  // collections; their "All" sub-tab (and every other tab) is just a status/flag
  // filter on FormSubmission itself.
  const isFollowUpSubTab = payload?.isFollowUpLead && !payload?.allLeads;
  const isMeetingSubTab = payload?.isMeetingLead && !payload?.allLeads;

  const regularParams = {
    staffId: userData?._id,
    userRole: userData?.role,
    formId: selectedFormId || undefined,
    page: currentPage,
    limit: pageLimit,
    fieldSearch: Object.keys(fieldSearch).length ? JSON.stringify(fieldSearch) : undefined,
    fieldFilter: Object.keys(filterValues).length ? JSON.stringify(filterValues) : undefined,
    ...(payload?.isMeetingLead && payload?.allLeads ? { status: "MEETING_SCHEDULED" } : {}),
    ...(payload?.isFollowUpLead && payload?.allLeads ? { status: "FOLLOWUP" } : {}),
    ...(payload && !payload?.isMeetingLead && !payload?.isFollowUpLead ? payload : {}),
  };

  const {
    data: regularData,
    isLoading: regularLoading,
    refetch: regularRefetch,
  } = useGetMyFormSubmissions(regularParams, !!userData?._id && !isFollowUpSubTab && !isMeetingSubTab);

  const {
    data: followUpData,
    isLoading: followUpLoading,
    refetch: followUpRefetch,
  } = useGetFollowUpFormLeads({ page: currentPage, limit: pageLimit, ...payload }, isFollowUpSubTab);

  const {
    data: meetingData,
    isLoading: meetingLoading,
    refetch: meetingRefetch,
  } = useGetMeetingFormLeads({ page: currentPage, limit: pageLimit, ...payload }, isMeetingSubTab);

  const isSubTab = isFollowUpSubTab || isMeetingSubTab;
  // Sub-tab endpoints return the raw paginate shape ({docs,...}); the regular
  // endpoint is wrapped in {success, data}. Normalize both to the same shape here.
  const submissions = isSubTab
    ? (isFollowUpSubTab ? followUpData : meetingData)?.docs || []
    : regularData?.data?.docs || [];
  const totalPages = isSubTab
    ? (isFollowUpSubTab ? followUpData : meetingData)?.totalPages
    : regularData?.data?.totalPages;
  const isLoading = isFollowUpSubTab ? followUpLoading : isMeetingSubTab ? meetingLoading : regularLoading;
  const refetch = isFollowUpSubTab ? followUpRefetch : isMeetingSubTab ? meetingRefetch : regularRefetch;

  const { mutate: updateStatus } = useUpdateFormSubmission({
    onSuccess: () => refetch(),
    onError: (err) => ErrorAlert(err?.message || "Status update failed"),
  });

  const getFormName = (formId) => {
    const form = find(forms, (f) => f._id === formId || f._id === formId?._id);
    return form?.name || "-";
  };

  const openAction = (dialog, id) => {
    setActiveId(id);
    dialog.onOpen();
  };

  // Mirrors LeadsList.js's handleStatus: CONVERTED opens the Convert dialog
  // instead of patching status directly; everything else patches straight away.
  const handleStatus = (status, id) => {
    setActiveId(id);
    if (status !== "CONVERTED") {
      updateStatus({ id, status });
    } else {
      convertDialog.onOpen();
    }
  };

  const handleAddFollowUpOrMeeting = (id, status) => {
    setActiveId(id);
    if (status === "MEETING_SCHEDULED") {
      meetingDialog.onOpen();
    } else {
      timelineDialog.onOpen();
    }
  };

  return (
    <Box p={4}>
      <Heading size="md" mb={4}>
        Form Leads
      </Heading>
      <HStack mb={4} justify="space-between" wrap="wrap">
        <HStack wrap="wrap" spacing={3}>
          <Select
            size="sm"
            w="220px"
            bg="white"
            value={selectedFormId}
            onChange={(e) => {
              setSelectedFormId(e.target.value);
              setCurrentPage(1);
              setSearchInputs({});
              setFilterValues({});
            }}
          >
            <option value="">All Forms</option>
            {map(forms, (form) => (
              <option key={form._id} value={form._id}>{form.name}</option>
            ))}
          </Select>

          {map(searchFields, (f) => (
            <Input
              key={f.key}
              size="sm"
              w="160px"
              placeholder={`Search ${f.label}`}
              value={searchInputs[f.key] || ""}
              onChange={(e) => setSearchInputs((prev) => ({ ...prev, [f.key]: e.target.value }))}
            />
          ))}

          {map(filterFields, (f) => (
            <Select
              key={f.key}
              size="sm"
              w="150px"
              placeholder={f.label}
              value={filterValues[f.key] || ""}
              onChange={(e) => {
                setFilterValues((prev) => ({ ...prev, [f.key]: e.target.value || undefined }));
                setCurrentPage(1);
              }}
            >
              {map(f.options, (opt) => (
                <option key={opt.name} value={opt.name}>{opt.name}</option>
              ))}
            </Select>
          ))}
        </HStack>
        <PageLimit pageLimit={pageLimit} setPageLimit={setPageLimit} setCurrentPage={setCurrentPage} />
      </HStack>

      <LoadingContainer loading={isLoading}>
        {submissions.length === 0 ? (
          <EmptyBox title="No form leads yet." />
        ) : (
          <TableContainer bg="white" borderRadius="md">
            <Table size="sm">
              <Thead>
                <Tr>
                  <Th>Form</Th>
                  <Th>Owner / Contact</Th>
                  <Th>Submitted At</Th>
                  <Th>Status</Th>
                  <Th>Source</Th>
                  <Th>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {map(submissions, (submission) => (
                  <Tr key={submission._id}>
                    <Td>{getFormName(submission.formId)}</Td>
                    <Td>
                      {submission.ownerName || submission.contact || "-"}
                      {submission.contact && submission.ownerName && (
                        <Box fontSize="xs" color="gray.500">{submission.contact}</Box>
                      )}
                    </Td>
                    <Td>
                      {submission.submittedAt
                        ? dayjs(submission.submittedAt).format("DD MMM, YYYY hh:mm a")
                        : "-"}
                    </Td>
                    <Td>
                      {submission.status === "CONVERTED" ? (
                        <Text fontSize="sm">{submission.status}</Text>
                      ) : (
                        <Select
                          size="xs"
                          width="150px"
                          value={submission.status}
                          onChange={(e) => handleStatus(e.target.value, submission._id)}
                        >
                          {map(LEADSTATUS, (s) => (
                            <option key={s.id} value={s.id}>{s.title}</option>
                          ))}
                        </Select>
                      )}
                    </Td>
                    <Td>
                      <Badge colorScheme={SOURCE_COLORS[submission.source] || "gray"}>
                        {submission.source}
                      </Badge>
                    </Td>
                    <Td>
                      <HStack spacing={2} wrap="wrap" fontSize="sm">
                        {submission.status !== "CONVERTED" && (
                          <Box
                            color="green.500"
                            cursor="pointer"
                            onClick={() => handleAddFollowUpOrMeeting(submission._id, submission.status)}
                          >
                            {submission.status === "MEETING_SCHEDULED" ? "Add Meeting" : "Add Followups"}
                          </Box>
                        )}
                        <Box color="red.400" cursor="pointer" onClick={() => openAction(followUpDialog, submission._id)}>
                          Followups
                        </Box>
                        <Box color="green.400" cursor="pointer" onClick={() => openAction(meetingDialog, submission._id)}>
                          Meetings
                        </Box>
                        <Box color="blue.500" cursor="pointer" onClick={() => openAction(collaboratorsDialog, submission._id)}>
                          Collaborators
                        </Box>
                        <Box color="green.500" cursor="pointer" onClick={() => openAction(callLogDialog, submission._id)}>
                          Call Log
                        </Box>
                        {submission.status !== "CONVERTED" && (
                          <Box color="purple.500" cursor="pointer" onClick={() => openAction(convertDialog, submission._id)}>
                            Convert
                          </Box>
                        )}
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </TableContainer>
        )}
      </LoadingContainer>

      <Pagination totalPages={totalPages} currentPage={currentPage} setCurrentPage={setCurrentPage} />

      {followUpDialog.isOpen && (
        <FormLeadFollowUpModal isOpen={followUpDialog.isOpen} onClose={followUpDialog.onClose} formSubmissionId={activeId} />
      )}
      {timelineDialog.isOpen && (
        <FormLeadTimelineModal isOpen={timelineDialog.isOpen} onClose={timelineDialog.onClose} formSubmissionId={activeId} />
      )}
      {meetingDialog.isOpen && (
        <FormLeadMeetingModal isOpen={meetingDialog.isOpen} onClose={meetingDialog.onClose} formSubmissionId={activeId} />
      )}
      {callLogDialog.isOpen && (
        <FormLeadCallLogModal isOpen={callLogDialog.isOpen} onClose={callLogDialog.onClose} formSubmissionId={activeId} />
      )}
      {collaboratorsDialog.isOpen && (
        <FormLeadCollaboratorsModal isOpen={collaboratorsDialog.isOpen} onClose={collaboratorsDialog.onClose} formSubmissionId={activeId} />
      )}
      {convertDialog.isOpen && (
        <ConvertFormLeadModal
          isOpen={convertDialog.isOpen}
          onClose={convertDialog.onClose}
          formSubmissionId={activeId}
          onConverted={refetch}
        />
      )}
    </Box>
  );
};

// Exact mirror of LeadsList.js's exported LeadTable/LeadsTab tab structure —
// same tab names/order, same nested Missed/Today/Upcoming sub-tabs under
// Follow-ups and Meetings — just rendering FormLeadsList instead of LeadsList.
export const FormLeadTable = () => {
  const LEADTABS = ["All", "Bucket", "Follow-ups", "Meetings", "Conversions"];

  return (
    <Tabs size="md" variant="enclosed" isLazy>
      <TabList>
        {map(LEADTABS, (tab, index) => (
          <Tab key={index}>{tab}</Tab>
        ))}
      </TabList>
      <TabPanels>
        <TabPanel>
          <FormLeadsTab />
        </TabPanel>
        <TabPanel>
          <FormLeadsTab payload={{ isBucket: true }} />
        </TabPanel>
        <TabPanel>
          <FormLeadsTab isShowTab payload={{ isFollowUpLead: true }} />
        </TabPanel>
        <TabPanel>
          <FormLeadsTab isShowTab payload={{ isMeetingLead: true }} />
        </TabPanel>
        <TabPanel>
          <FormLeadsTab payload={{ isConverted: true }} />
        </TabPanel>
      </TabPanels>
    </Tabs>
  );
};

const FormLeadsTab = ({ isShowTab, payload }) => {
  const tabCss = { border: "1px solid", borderColor: "gray.100" };
  return (
    <Box>
      {isShowTab ? (
        <Tabs size="sm" variant="soft-rounded" colorScheme="green" isFitted defaultIndex={0} isLazy>
          <TabList>
            <Tab _selected={{ color: "white", bg: "blue.200" }} {...tabCss}>All</Tab>
            <Tab _selected={{ color: "white", bg: "red.200" }} {...tabCss}>Missed</Tab>
            <Tab _selected={{ color: "white", bg: "green.200" }} {...tabCss}>Today</Tab>
            <Tab _selected={{ color: "white", bg: "blue.200" }} {...tabCss}>Upcoming</Tab>
          </TabList>
          <TabPanels>
            <TabPanel>
              <FormLeadsList payload={{ ...payload, allLeads: true }} />
            </TabPanel>
            <TabPanel>
              <FormLeadsList payload={{ ...payload, passed: true }} />
            </TabPanel>
            <TabPanel>
              <FormLeadsList payload={{ ...payload, today: true }} />
            </TabPanel>
            <TabPanel>
              <FormLeadsList payload={{ ...payload, upcoming: true }} />
            </TabPanel>
          </TabPanels>
        </Tabs>
      ) : (
        <FormLeadsList payload={payload} />
      )}
    </Box>
  );
};
