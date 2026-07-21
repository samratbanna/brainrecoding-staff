import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import dayjs from "dayjs";
import { map } from "lodash";
import { useLoginStore } from "@/store/login";
import {
  useGetFormLeadCallLogs,
  useAddFormLeadCallLog,
} from "@/services/form-builder.service";
import { EmptyBox } from "@/common/EmptyBox";
import { LoadingContainer } from "@/common/LoadingContainer";
import { ErrorAlert, SuccessAlert } from "@/utils/Helper";

const CALL_STATUS_OPTIONS = [
  { id: "ANSWERED", value: "Answered" },
  { id: "INVALID_NUMBER", value: "Invalid Number" },
  { id: "NO_ANSWER", value: "No Answer" },
  { id: "BUSY", value: "Busy" },
];

export const FormLeadCallLogModal = ({ isOpen, onClose, formSubmissionId }) => {
  const { userData } = useLoginStore((s) => ({ userData: s.userData }));
  const { register, handleSubmit, reset } = useForm();

  const { data: callLogs, isLoading, refetch } = useGetFormLeadCallLogs(
    formSubmissionId,
    isOpen
  );

  const { mutate: addCallLog, isPending } = useAddFormLeadCallLog({
    onSuccess: () => {
      SuccessAlert("Call log added");
      reset();
      refetch();
    },
    onError: (err) => ErrorAlert(err?.message || "Failed to add call log"),
  });

  const onSubmit = (data) => {
    addCallLog({ ...data, formSubmissionId, dateTime: new Date().toISOString(), createdBy: userData?._id });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <ModalOverlay />
      <form onSubmit={handleSubmit(onSubmit)}>
        <ModalContent color="black">
          <ModalHeader>Call Log</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl mb={4} isRequired>
              <FormLabel fontSize="sm">Call Status</FormLabel>
              <Select size="sm" placeholder="Select Call Status" {...register("callStatus", { required: true })}>
                {map(CALL_STATUS_OPTIONS, (s) => (
                  <option key={s.id} value={s.id}>{s.value}</option>
                ))}
              </Select>
            </FormControl>

            <LoadingContainer loading={isLoading}>
              {!callLogs?.length ? (
                <EmptyBox title="No call logs yet" />
              ) : (
                <Stack spacing={2}>
                  {map(callLogs, (c) => (
                    <Box key={c._id} border="1px solid" borderColor="gray.200" borderRadius="md" p={2}>
                      <Text fontSize="sm">{c.callStatus}</Text>
                      <Text fontSize="xs" color="gray.500">
                        {dayjs(c.dateTime || c.createdAt).format("DD MMM, YYYY hh:mm a")}
                      </Text>
                    </Box>
                  ))}
                </Stack>
              )}
            </LoadingContainer>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" mr={3} onClick={onClose}>
              Close
            </Button>
            <Button size="sm" colorScheme="defaultColor" type="submit" isLoading={isPending}>
              Add
            </Button>
          </ModalFooter>
        </ModalContent>
      </form>
    </Modal>
  );
};
