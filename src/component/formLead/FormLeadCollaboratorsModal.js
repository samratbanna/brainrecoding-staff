import {
  Box,
  Button,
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
import { useState } from "react";
import { map } from "lodash";
import { useLoginStore } from "@/store/login";
import { useGetBottomHeirarchy } from "@/services/staff.service";
import {
  useGetFormLeadCollaborators,
  useAssignFormSubmissionStaff,
} from "@/services/form-builder.service";
import { EmptyBox } from "@/common/EmptyBox";
import { LoadingContainer } from "@/common/LoadingContainer";
import { ErrorAlert, SuccessAlert } from "@/utils/Helper";

export const FormLeadCollaboratorsModal = ({ isOpen, onClose, formSubmissionId }) => {
  const { userData } = useLoginStore((s) => ({ userData: s.userData }));
  const [staffId, setStaffId] = useState("");

  const { data: collaborators, isLoading, refetch } = useGetFormLeadCollaborators(
    formSubmissionId,
    isOpen
  );
  const { data: bottomHierarchy } = useGetBottomHeirarchy({ staffId: userData?._id });
  const staffOptions = bottomHierarchy?.data || bottomHierarchy || [];

  const { mutate: assignStaff, isPending } = useAssignFormSubmissionStaff({
    onSuccess: () => {
      SuccessAlert("Collaborator added");
      setStaffId("");
      refetch();
    },
    onError: (err) => ErrorAlert(err?.message || "Failed to add collaborator"),
  });

  const handleAssign = () => {
    if (!staffId) return;
    assignStaff({ id: formSubmissionId, staffId, assignedBy: userData?._id, role: "viewer" });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <ModalOverlay />
      <ModalContent color="black">
        <ModalHeader>Collaborators</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Box display="flex" gap={2} mb={4}>
            <Select size="sm" placeholder="Select staff" value={staffId} onChange={(e) => setStaffId(e.target.value)}>
              {map(staffOptions, (s) => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </Select>
            <Button size="sm" colorScheme="defaultColor" onClick={handleAssign} isLoading={isPending}>
              Add
            </Button>
          </Box>

          <LoadingContainer loading={isLoading}>
            {!collaborators?.length ? (
              <EmptyBox title="No collaborators yet" />
            ) : (
              <Stack spacing={2}>
                {map(collaborators, (c) => (
                  <Box key={c._id} border="1px solid" borderColor="gray.200" borderRadius="md" p={2}>
                    <Text fontSize="sm">{c.staffId?.name || c.staffId}</Text>
                    <Text fontSize="xs" color="gray.500">{c.role}</Text>
                  </Box>
                ))}
              </Stack>
            )}
          </LoadingContainer>
        </ModalBody>
        <ModalFooter>
          <Button size="sm" onClick={onClose}>Close</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};
