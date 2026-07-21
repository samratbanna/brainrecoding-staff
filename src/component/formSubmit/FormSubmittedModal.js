import {
  Box,
  Center,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalOverlay,
  Text,
} from "@chakra-ui/react";
import { TiTick } from "react-icons/ti";

export const FormSubmittedModal = ({ isOpen, onClose }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton />
        <ModalBody>
          <Box p={6}>
            <Center>
              <Box
                borderRadius={50}
                border="3px solid"
                color="green.400"
                borderColor="green.400"
              >
                <TiTick fontSize={50} />
              </Box>
            </Center>
            <Text
              textAlign="center"
              color="green.400"
              mt={2}
              fontSize="2xl"
              fontWeight="bold"
            >
              Submitted successfully!
            </Text>
          </Box>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};
