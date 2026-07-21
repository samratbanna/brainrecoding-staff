import {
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
} from "@chakra-ui/react";
import { useState } from "react";
import { useConvertFormSubmission } from "@/services/form-builder.service";
import { ErrorAlert, SuccessAlert } from "@/utils/Helper";

export const ConvertFormLeadModal = ({ isOpen, onClose, formSubmissionId, onConverted }) => {
  const [finalAmount, setFinalAmount] = useState("");

  const { mutate: convert, isPending } = useConvertFormSubmission({
    onSuccess: () => {
      SuccessAlert("Lead converted");
      setFinalAmount("");
      onConverted?.();
      onClose();
    },
    onError: (err) => ErrorAlert(err?.message || "Conversion failed"),
  });

  const handleSubmit = () => {
    if (!finalAmount) return;
    convert({ id: formSubmissionId, finalAmount: Number(finalAmount) });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <ModalOverlay />
      <ModalContent color="black">
        <ModalHeader>Convert Lead</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl isRequired>
            <FormLabel fontSize="sm">Final Amount</FormLabel>
            <Input
              size="sm"
              type="number"
              value={finalAmount}
              onChange={(e) => setFinalAmount(e.target.value)}
            />
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <Button size="sm" mr={3} onClick={onClose}>Cancel</Button>
          <Button size="sm" colorScheme="green" onClick={handleSubmit} isLoading={isPending}>
            Convert
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};
