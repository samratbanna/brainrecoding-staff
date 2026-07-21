import {
  Box,
  Button,
  Checkbox,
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
  Textarea,
} from "@chakra-ui/react";
import { Controller, useForm } from "react-hook-form";
import { useLoginStore } from "@/store/login";
import { useAddFormLeadFollowUp } from "@/services/form-builder.service";
import { ErrorAlert, SuccessAlert } from "@/utils/Helper";

// Mirrors brainrecoding-staff's own (simpler) TimeLineModal.js — no
// status-aware fields, assignedTo defaults to the current staff member.
export const FormLeadTimelineModal = ({ isOpen, onClose, formSubmissionId }) => {
  const { control, handleSubmit, watch } = useForm();
  const { userData } = useLoginStore((s) => ({ userData: s.userData }));

  const { mutate: addFollowUp, isPending } = useAddFormLeadFollowUp({
    onSuccess: () => {
      SuccessAlert("Followup added");
      onClose();
    },
    onError: (err) => ErrorAlert(err?.message || "Failed to add followup"),
  });

  const follow = watch("follow");
  const onSubmit = (data) => {
    addFollowUp({ formSubmissionId, assignedTo: userData?._id, ...data });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <form onSubmit={handleSubmit(onSubmit)}>
        <ModalContent>
          <ModalHeader>TimeLine</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Box>
              <FormControl>
                <Controller
                  control={control}
                  name="follow"
                  render={({ field }) => <Checkbox {...field}>Need to follow?</Checkbox>}
                />
              </FormControl>
              {follow && (
                <FormControl mt={4}>
                  <FormLabel>Date on</FormLabel>
                  <Controller
                    control={control}
                    name="dateTime"
                    render={({ field }) => <Input {...field} type="datetime-local" size="sm" />}
                  />
                </FormControl>
              )}
              <FormControl isRequired mt={2}>
                <FormLabel>Remarks</FormLabel>
                <Controller
                  control={control}
                  name="remark"
                  render={({ field }) => (
                    <Textarea {...field} size="sm" placeholder="Enter remarks here.." />
                  )}
                />
              </FormControl>
            </Box>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" mr={3} onClick={onClose}>Cancel</Button>
            <Button isLoading={isPending} type="submit" colorScheme="defaultColor" size="sm">
              Submit
            </Button>
          </ModalFooter>
        </ModalContent>
      </form>
    </Modal>
  );
};
