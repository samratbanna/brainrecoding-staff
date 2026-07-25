import { Badge, Box, Card, CardBody, Heading, SimpleGrid, Text, Button, Stack, HStack, useDisclosure } from "@chakra-ui/react";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { map, size } from "lodash";
import { useLoginStore } from "@/store/login";
import { useGetVisibleForms } from "@/services/form-builder.service";
import { LoadingContainer } from "@/common/LoadingContainer";
import { EmptyBox } from "@/common/EmptyBox";
import { ShareFormLinkModal } from "./ShareFormLinkModal";

export const MyFormsList = () => {
  const router = useRouter();
  const { userData } = useLoginStore((s) => ({ userData: s.userData }));
  const { data, isLoading } = useGetVisibleForms(
    userData?._id,
    userData?.role
  );

  const forms = data?.data || [];

  const shareDialog = useDisclosure();
  const [shareForm, setShareForm] = useState(null);

  const handleOpenShare = (form) => {
    setShareForm(form);
    shareDialog.onOpen();
  };

  return (
    <Box p={4}>
      <Heading size="md" mb={4}>
        Forms
      </Heading>
      <LoadingContainer loading={isLoading}>
        {size(forms) === 0 ? (
          <EmptyBox title="No forms available to you yet. Ask your admin to share a form." />
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
            {map(forms, (form) => (
              <Card key={form._id}>
                <CardBody>
                  <Stack spacing={3}>
                    <Heading size="sm">{form.name}</Heading>
                    <Badge w="fit-content" colorScheme="blue">
                      {size(form.fields)} fields
                    </Badge>
                    <HStack>
                      <Button
                        colorScheme="defaultColor"
                        size="sm"
                        onClick={() => router.push(`/forms/${form._id}/submit`)}
                      >
                        Fill Form
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleOpenShare(form)}>
                        Share
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.push(`/leads?formId=${form._id}`)}
                      >
                        View Leads
                      </Button>
                    </HStack>
                  </Stack>
                </CardBody>
              </Card>
            ))}
          </SimpleGrid>
        )}
      </LoadingContainer>

      <ShareFormLinkModal
        isOpen={shareDialog.isOpen}
        onClose={shareDialog.onClose}
        form={shareForm}
      />
    </Box>
  );
};
