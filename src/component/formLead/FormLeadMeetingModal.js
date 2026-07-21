import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import dayjs from "dayjs";
import { map } from "lodash";
import { useLoginStore } from "@/store/login";
import {
  useGetFormLeadMeetings,
  useAddFormLeadMeeting,
} from "@/services/form-builder.service";
import { EmptyBox } from "@/common/EmptyBox";
import { LoadingContainer } from "@/common/LoadingContainer";
import { ErrorAlert, SuccessAlert } from "@/utils/Helper";

export const FormLeadMeetingModal = ({ isOpen, onClose, formSubmissionId }) => {
  const { userData } = useLoginStore((s) => ({ userData: s.userData }));
  const { register, handleSubmit, reset } = useForm();

  const { data: meetings, isLoading, refetch } = useGetFormLeadMeetings(
    formSubmissionId,
    isOpen
  );

  const { mutate: addMeeting, isPending } = useAddFormLeadMeeting({
    onSuccess: () => {
      SuccessAlert("Meeting scheduled");
      reset();
      refetch();
    },
    onError: (err) => ErrorAlert(err?.message || "Failed to schedule meeting"),
  });

  const onSubmit = (data) => {
    addMeeting({ ...data, formSubmissionId, staffId: userData?._id });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <ModalOverlay />
      <form onSubmit={handleSubmit(onSubmit)}>
        <ModalContent color="black">
          <ModalHeader>Meetings</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={3} mb={4}>
              <FormControl>
                <FormLabel fontSize="sm">Title</FormLabel>
                <Input size="sm" {...register("title", { required: true })} />
              </FormControl>
              <FormControl>
                <FormLabel fontSize="sm">Date & Time</FormLabel>
                <Input size="sm" type="datetime-local" {...register("dateTime", { required: true })} />
              </FormControl>
              <FormControl>
                <FormLabel fontSize="sm">Meeting Link (optional)</FormLabel>
                <Input size="sm" {...register("url")} />
              </FormControl>
            </Stack>

            <LoadingContainer loading={isLoading}>
              {!meetings?.length ? (
                <EmptyBox title="No meetings yet" />
              ) : (
                <Stack spacing={2}>
                  {map(meetings, (m) => (
                    <Box key={m._id} border="1px solid" borderColor="gray.200" borderRadius="md" p={2}>
                      <Text fontSize="sm"><b>{m.title}</b></Text>
                      {m.dateTime && (
                        <Text fontSize="xs" color="gray.500">
                          {dayjs(m.dateTime).format("DD MMM, YYYY hh:mm a")}
                        </Text>
                      )}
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
              Schedule
            </Button>
          </ModalFooter>
        </ModalContent>
      </form>
    </Modal>
  );
};
