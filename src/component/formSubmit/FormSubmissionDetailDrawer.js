import {
  Box,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  FormLabel,
  Text,
} from "@chakra-ui/react";
import { map } from "lodash";

const DataValue = ({ title, value }) => (
  <Box mb={3}>
    <FormLabel fontWeight="semibold">{title}</FormLabel>
    <Text mt={-2} color="gray.500">
      {Array.isArray(value) ? value.join(", ") : value ?? ""}
    </Text>
  </Box>
);

export const FormSubmissionDetailDrawer = ({ isOpen, onClose, submission }) => {
  return (
    <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
      <DrawerOverlay />
      <DrawerContent>
        <DrawerCloseButton />
        <DrawerHeader>Submission Details</DrawerHeader>
        <DrawerBody>
          {map(submission?.values, (v) => (
            <DataValue
              key={v.fieldKey}
              title={v.label || v.fieldKey}
              value={v.value}
            />
          ))}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
};
