import {
  Box,
  Heading,
  HStack,
  Select,
  Table,
  TableContainer,
  Tag,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  useDisclosure,
} from "@chakra-ui/react";
import { useState } from "react";
import { find, map } from "lodash";
import dayjs from "dayjs";
import { useLoginStore } from "@/store/login";
import {
  useGetMyFormSubmissions,
  useGetVisibleForms,
} from "@/services/form-builder.service";
import { LoadingContainer } from "@/common/LoadingContainer";
import { EmptyBox } from "@/common/EmptyBox";
import { Pagination } from "@/common/Pagination";
import { PageLimit } from "@/common/PageLimit";
import { FormSubmissionDetailDrawer } from "./FormSubmissionDetailDrawer";
import { LEADSTATUS } from "@/constant";

// Same status pipeline as regular Leads (src/constant/index.js LEADSTATUS)
const STATUS_COLORS = {
  PENDING: "gray",
  RINGING: "cyan",
  FOLLOWUP: "orange",
  MEETING_SCHEDULED: "purple",
  DEMO_SCHEDULED: "purple",
  IN_PROCESS: "blue",
  NOT_INTERESTED: "red",
  REJECTED: "red",
  DUPLICATE: "red",
  WRONG_NO: "red",
  CONVERTED: "green",
};

const getStatusLabel = (status) =>
  find(LEADSTATUS, { id: status })?.title || status;

const SOURCE_COLORS = {
  MANUAL: "gray",
  META_ADS: "blue",
  GOOGLE_SHEET: "green",
  WHATSAPP_FLOW: "purple",
};

export const MyFormSubmissionsList = () => {
  const [selectedFormId, setSelectedFormId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageLimit, setPageLimit] = useState(50);
  const [activeSubmission, setActiveSubmission] = useState();

  const { isOpen, onOpen, onClose } = useDisclosure();

  const { userData } = useLoginStore((s) => ({ userData: s.userData }));

  const { data: formsData } = useGetVisibleForms(
    userData?._id,
    userData?.role
  );
  const forms = formsData?.data || [];

  const { data, isLoading } = useGetMyFormSubmissions(
    {
      staffId: userData?._id,
      userRole: userData?.role,
      formId: selectedFormId || undefined,
      page: currentPage,
      limit: pageLimit,
    },
    !!userData?._id
  );

  const submissions = data?.docs || [];
  const totalPages = data?.totalPages;

  const getFormName = (formId) => {
    const form = find(forms, (f) => f._id === formId || f._id === formId?._id);
    return form?.name || formId?.name || "-";
  };

  const handleRowClick = (submission) => {
    setActiveSubmission(submission);
    onOpen();
  };

  return (
    <Box p={4}>
      <Heading size="md" mb={4}>
        My Submissions
      </Heading>
      <HStack mb={4} justify="space-between">
        <Select
          size="sm"
          w="250px"
          bg="white"
          value={selectedFormId}
          onChange={(e) => {
            setSelectedFormId(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="">All Forms</option>
          {map(forms, (form) => (
            <option key={form._id} value={form._id}>
              {form.name}
            </option>
          ))}
        </Select>
        <PageLimit
          pageLimit={pageLimit}
          setPageLimit={setPageLimit}
          setCurrentPage={setCurrentPage}
        />
      </HStack>
      <LoadingContainer loading={isLoading}>
        {submissions.length === 0 ? (
          <EmptyBox title="No submissions yet." />
        ) : (
          <TableContainer bg="white" borderRadius="md">
            <Table size="sm">
              <Thead>
                <Tr>
                  <Th>Form</Th>
                  <Th>Submitted At</Th>
                  <Th>Contact</Th>
                  <Th>Status</Th>
                  <Th>Source</Th>
                </Tr>
              </Thead>
              <Tbody>
                {map(submissions, (submission) => (
                  <Tr
                    key={submission._id}
                    cursor="pointer"
                    _hover={{ bg: "gray.50" }}
                    onClick={() => handleRowClick(submission)}
                  >
                    <Td>{getFormName(submission.formId)}</Td>
                    <Td>
                      {submission.createdAt
                        ? dayjs(submission.createdAt).format(
                            "DD MMM, YYYY hh:mm a"
                          )
                        : "-"}
                    </Td>
                    <Td>{submission.contact || "-"}</Td>
                    <Td>
                      <Tag colorScheme={STATUS_COLORS[submission.status] || "gray"}>
                        {getStatusLabel(submission.status)}
                      </Tag>
                    </Td>
                    <Td>
                      <Tag colorScheme={SOURCE_COLORS[submission.source] || "gray"}>
                        {submission.source}
                      </Tag>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </TableContainer>
        )}
      </LoadingContainer>
      <Pagination
        totalPages={totalPages}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />
      {isOpen && (
        <FormSubmissionDetailDrawer
          isOpen={isOpen}
          onClose={onClose}
          submission={activeSubmission}
        />
      )}
    </Box>
  );
};
