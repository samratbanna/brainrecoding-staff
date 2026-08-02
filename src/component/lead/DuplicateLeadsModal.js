import { EmptyBox } from "@/common/EmptyBox";
import { LoadingContainer } from "@/common/LoadingContainer";
import { useGetLeadsByIds } from "@/services/lead.service";
import {
  Box,
  Flex,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Stack,
  Tag,
  Text,
} from "@chakra-ui/react";
import { map } from "lodash";
import dayjs from "dayjs";

export const DuplicateLeadsModal = ({ isOpen, onClose, duplicateLeadIds }) => {
  const { data: duplicateLeads, isLoading } = useGetLeadsByIds(
    duplicateLeadIds,
    isOpen
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent color={"black"}>
        <ModalHeader>Possible Duplicate Leads</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <LoadingContainer loading={isLoading}>
            {duplicateLeads?.length ? (
              <Stack spacing={3} pb={5}>
                {map(duplicateLeads, (lead) => (
                  <Flex
                    key={lead?._id}
                    border={"1px solid gray"}
                    borderRadius={"md"}
                    p={2}
                    align={"center"}
                    justify={"space-between"}
                  >
                    <Box>
                      <Text fontWeight={500}>{lead?.ownerName}</Text>
                      <Text fontWeight={500}>
                        {lead?.contact || lead?.whatsAppNumber}
                      </Text>
                      {lead?.leadSource ? (
                        <Tag size="sm" colorScheme="defaultColor" mt={1}>
                          {lead.leadSource}
                        </Tag>
                      ) : null}
                    </Box>
                    <Box textAlign="right">
                      <Text fontWeight={500}>{lead?.status}</Text>
                      <Text fontSize="sm" color="gray.500">
                        {lead?.createdAt
                          ? dayjs(lead.createdAt).format("DD MMM, YYYY hh:mm a")
                          : "-"}
                      </Text>
                    </Box>
                  </Flex>
                ))}
              </Stack>
            ) : (
              <EmptyBox title="No Duplicate Leads Found" />
            )}
          </LoadingContainer>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};
