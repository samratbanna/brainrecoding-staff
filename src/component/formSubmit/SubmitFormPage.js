import {
  Box,
  Button,
  Heading,
  Stack,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import React from "react";
import { useForm } from "react-hook-form";
import { sortBy } from "lodash";
import NextLink from "next/link";
import { useLoginStore } from "@/store/login";
import {
  useSubmitForm,
  useGetForm,
} from "@/services/form-builder.service";
import { ErrorAlert } from "@/utils/Helper";
import { LoadingContainer } from "@/common/LoadingContainer";
import { DynamicFormFields } from "./DynamicFormFields";
import { FormSubmittedModal } from "./FormSubmittedModal";

export const SubmitFormPage = ({ formId }) => {
  const { userData } = useLoginStore((s) => ({ userData: s.userData }));
  const {
    isOpen: isOpenGreetModal,
    onOpen: onOpenGreetModal,
    onClose: onCloseGreetModal,
  } = useDisclosure();

  const { data: formData, isLoading } = useGetForm(formId);
  const form = formData?.data;

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm();

  const { mutate: submitForm, isPending } = useSubmitForm({
    onSuccess: () => {
      onOpenGreetModal();
      reset();
    },
    onError: (err) => ErrorAlert(err?.message || "Submission failed"),
  });

  const onSubmit = (formValues) => {
    const payload = {
      formId,
      staffId: userData?._id,
      values: (form?.fields || []).map((f) => ({
        fieldKey: f.key,
        value: formValues[f.key],
      })),
    };
    submitForm(payload);
  };

  return (
    <Box p={4}>
      <LoadingContainer loading={isLoading}>
        {!form ? (
          <Box textAlign="center" py={10}>
            <Text mb={4}>
              This form is not available or you don&apos;t have access to it.
            </Text>
            <NextLink href="/forms">Back to Forms</NextLink>
          </Box>
        ) : (
          <Box
            bg="white"
            p={7}
            borderRadius="md"
            boxShadow="sm"
            border="1px solid"
            borderColor="gray.300"
            maxW={{ lg: "50%", md: "70%", base: "100%" }}
            m="auto"
          >
            <Heading size="md" textAlign="center">
              {form?.name}
            </Heading>
            {form?.description && (
              <Text textAlign="center" color="gray.500" mt={1}>
                {form.description}
              </Text>
            )}
            <form onSubmit={handleSubmit(onSubmit)}>
              <Stack mt={4}>
                <DynamicFormFields
                  fields={sortBy(form?.fields, "order")}
                  control={control}
                  errors={errors}
                  setValue={setValue}
                />
                <Button
                  type="submit"
                  colorScheme="defaultColor"
                  variant="solid"
                  w="full"
                  mt={3}
                  isLoading={isPending}
                >
                  Submit
                </Button>
              </Stack>
            </form>
          </Box>
        )}
      </LoadingContainer>
      {isOpenGreetModal && (
        <FormSubmittedModal
          isOpen={isOpenGreetModal}
          onClose={onCloseGreetModal}
        />
      )}
    </Box>
  );
};
