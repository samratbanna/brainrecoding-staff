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
  Textarea,
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import dayjs from "dayjs";
import { map } from "lodash";
import { useLoginStore } from "@/store/login";
import {
  useGetFormLeadFollowUps,
  useAddFormLeadFollowUp,
} from "@/services/form-builder.service";
import { EmptyBox } from "@/common/EmptyBox";
import { LoadingContainer } from "@/common/LoadingContainer";
import { ErrorAlert, SuccessAlert } from "@/utils/Helper";

export const FormLeadFollowUpModal = ({ isOpen, onClose, formSubmissionId }) => {
  const { userData } = useLoginStore((s) => ({ userData: s.userData }));
  const { register, handleSubmit, reset } = useForm();

  const { data: followUps, isLoading, refetch } = useGetFormLeadFollowUps(
    formSubmissionId,
    isOpen
  );

  const { mutate: addFollowUp, isPending } = useAddFormLeadFollowUp({
    onSuccess: () => {
      SuccessAlert("Follow-up added");
      reset();
      refetch();
    },
    onError: (err) => ErrorAlert(err?.message || "Failed to add follow-up"),
  });

  const onSubmit = (data) => {
    addFollowUp({ ...data, formSubmissionId, assignedTo: userData?._id });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <ModalOverlay />
      <form onSubmit={handleSubmit(onSubmit)}>
        <ModalContent color="black">
          <ModalHeader>Follow-ups</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={3} mb={4}>
              <FormControl>
                <FormLabel fontSize="sm">Remark</FormLabel>
                <Textarea size="sm" {...register("remark", { required: true })} />
              </FormControl>
              <FormControl>
                <FormLabel fontSize="sm">Next Follow-up Date</FormLabel>
                <Input size="sm" type="datetime-local" {...register("dateTime")} />
              </FormControl>
            </Stack>

            <LoadingContainer loading={isLoading}>
              {!followUps?.length ? (
                <EmptyBox title="No follow-ups yet" />
              ) : (
                <Stack spacing={2}>
                  {map(followUps, (f) => (
                    <Box key={f._id} border="1px solid" borderColor="gray.200" borderRadius="md" p={2}>
                      {f.title && <Text fontSize="sm"><b>{f.title}</b></Text>}
                      {f.remark && <Text fontSize="sm">{f.remark}</Text>}
                      <Text fontSize="xs" color="gray.500">
                        {dayjs(f.createdAt).format("DD MMM, YYYY hh:mm a")}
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
