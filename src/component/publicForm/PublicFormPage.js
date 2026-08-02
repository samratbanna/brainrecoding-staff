import { Box, Button, Center, Heading, Spinner, Stack, Text, VStack } from "@chakra-ui/react";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { sortBy } from "lodash";
import { CheckCircleIcon } from "@chakra-ui/icons";
import {
  useGetPublicForm,
  useSubmitPublicForm,
} from "@/services/form-builder.service";
import { ErrorAlert } from "@/utils/Helper";
import { DynamicFormFields } from "@/component/formSubmit/DynamicFormFields";

export const PublicFormPage = ({ token }) => {
  const [submitted, setSubmitted] = useState(false);
  const { data: formData, isLoading, isError } = useGetPublicForm(token);
  const form = formData?.data;

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm();

  const { mutate: submitForm, isPending } = useSubmitPublicForm({
    onSuccess: () => setSubmitted(true),
    onError: (err) => ErrorAlert(err?.message || "Submission failed"),
  });

  const onSubmit = (formValues) => {
    submitForm({
      token,
      values: (form?.fields || []).map((f) => ({
        fieldKey: f.key,
        value: formValues[f.key],
      })),
    });
  };

  if (isLoading) {
    return (
      <Center minH="100vh">
        <Spinner />
      </Center>
    );
  }

  if (isError || !form) {
    return (
      <Center minH="100vh" p={4}>
        <Text color="gray.500" textAlign="center">
          This link is invalid or no longer available.
        </Text>
      </Center>
    );
  }

  if (submitted) {
    return (
      <Center minH="100vh" p={4}>
        <VStack spacing={3}>
          <CheckCircleIcon boxSize={10} color="green.400" />
          <Heading size="md">Thank you!</Heading>
          <Text color="gray.500">Your response has been submitted.</Text>
        </VStack>
      </Center>
    );
  }

  return (
    <Center minH="100vh" bg="gray.50" p={4}>
      <Box
        bg="white"
        p={7}
        borderRadius="lg"
        boxShadow="md"
        maxW={{ base: "100%", md: "560px" }}
        w="full"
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
    </Center>
  );
};
