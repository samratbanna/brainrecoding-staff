import {
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  Icon,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Textarea,
  useDisclosure,
} from "@chakra-ui/react";
import React, { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import { useLeadStore } from "@/store/lead";
import { find, map } from "lodash";
import { LEAD_ADDED_BY_TYPE, STATUS } from "@/constant";
import { GreetingModal } from "./GreetingModal";
import {
  useGetAreas,
  useGetDistricts,
  useGetStates,
} from "@/services/state.service";
import { useGetPublicStaffProfile } from "@/services/staff.service";
import {
  BsBuilding,
  BsEnvelope,
  BsGeoAlt,
  BsPerson,
  BsPersonBadge,
  BsPin,
  BsTelephone,
  BsChatDots,
  BsWhatsapp,
} from "react-icons/bs";

const sectionHeadingCss = {
  fontSize: "sm",
  fontWeight: "bold",
  letterSpacing: "wide",
  textTransform: "uppercase",
};

export const Form = () => {
  const {
    isOpen: isOpenGreetModal,
    onOpen: onOpenGreetModal,
    onClose: onCloseGreetModal,
  } = useDisclosure();
  const { control, handleSubmit, watch, reset, setValue } = useForm({
    defaultValues: {
      ownerName: "",
      schoolName: "",
      contact: "",
      whatsAppNumber: "",
      email: "",
      schoolAddress: "",
      schoolMedium: "",
      schoolType: "",
      state: "",
      district: "",
      area: "",
      tehsil: "",
      blockName: "",
      totalStudent: "",
      fees: "",
      pincode: "",
      aboutYou: "",
      message: "",
    },
  });

  const searchParams = useSearchParams();
  const sellerId = searchParams.get("id");
  const leadType = searchParams.get("type");

  const { createLeadStatus, createLeadAction, resetStatus } = useLeadStore(
    (s) => ({
      createLeadStatus: s.createLeadStatus,
      createLeadAction: s.createLeadAction,
      resetStatus: s.resetStatus,
    })
  );

  // Greet the visitor with the referring staff member's / organization's name
  const { data: staffProfile, isLoading: isLoadingStaffProfile } =
    useGetPublicStaffProfile(sellerId, !!sellerId);
  const staffName = staffProfile?.name || staffProfile?.staff?.name || "";
  const organizationName =
    staffProfile?.organization?.name ||
    staffProfile?.org?.name ||
    staffProfile?.orgName ||
    "Brain Recoding";

  const selectedState = watch("state");
  const selectedDistrict = watch("district");
  const selectedArea = watch("area");

  // Fetch states
  const { data: states = [], isLoading: isLoadingStates } = useGetStates();

  // Find selected state data
  const selectedStateData = useMemo(
    () => find(states, (state) => state.name === selectedState),
    [selectedState, states]
  );

  // Fetch districts when state is selected
  const { data: districts = [], isLoading: isLoadingDistricts } =
    useGetDistricts(
      selectedStateData?.id || selectedStateData?._id,
      !!(selectedStateData?.id || selectedStateData?._id)
    );

  // Find selected district data
  const selectedDistrictData = useMemo(
    () => find(districts, (district) => district.name === selectedDistrict),
    [selectedDistrict, districts]
  );

  // Fetch areas when district is selected
  const { data: areas = [], isLoading: isLoadingAreas } = useGetAreas(
    selectedStateData?.id || selectedStateData?._id,
    selectedDistrictData?.id || selectedDistrictData?._id,
    !!(selectedStateData?.id || selectedStateData?._id) &&
      !!(selectedDistrictData?.id || selectedDistrictData?._id)
  );

  // Find selected area data
  const selectedAreaData = useMemo(
    () => find(areas, (area) => area.name === selectedArea),
    [selectedArea, areas]
  );

  // Reset dependent fields when state changes
  useEffect(() => {
    if (selectedState) {
      setValue("district", "");
      setValue("area", "");
      setValue("pincode", "");
    }
  }, [selectedState, setValue]);

  // Reset area field when district changes
  useEffect(() => {
    if (selectedDistrict) {
      setValue("area", "");
      setValue("pincode", "");
    }
  }, [selectedDistrict, setValue]);

  // Auto-fill pincode when area is selected and has pincode
  useEffect(() => {
    if (selectedAreaData?.pincode) {
      setValue("pincode", selectedAreaData.pincode);
    }
  }, [selectedAreaData, setValue]);

  const onSubmit = (data) => {
    let params = {
      ...data,
      isActive: true,
      leadType: leadType === "FRANCHISE" ? "FRANCHISE" : "BRAIN",
    };
    if (leadType === "REFER") {
      params = {
        ...params,
        referId: sellerId,
      };
    } else {
      params = {
        ...params,
        staffId: sellerId,
      };
    }
    createLeadAction(params);
  };

  useEffect(() => {
    if (createLeadStatus === STATUS.SUCCESS) {
      onOpenGreetModal();
      reset();
      resetStatus();
    }
  }, [createLeadStatus, reset, resetStatus, onOpenGreetModal]);

  const fieldSize = "md";
  const inputBg = "white";
  const inputBorderColor = "gray.200";

  return (
    <Box
      minH="100vh"
      bgGradient="linear(135deg, purple.700 0%, blue.600 45%, teal.400 100%)"
      py={{ base: 6, md: 12 }}
      px={{ base: 3, md: 6 }}
    >
      <Box maxW="720px" mx="auto">
        {/* ── Colorful branded hero ───────────────────────────────── */}
        <Box
          bgGradient="linear(to-r, purple.600, blue.500, teal.400)"
          borderTopRadius="2xl"
          px={{ base: 5, md: 10 }}
          py={{ base: 6, md: 8 }}
          textAlign="center"
          color="white"
          boxShadow="lg"
        >
          <Badge
            colorScheme="whiteAlpha"
            bg="whiteAlpha.300"
            color="white"
            px={3}
            py={1}
            borderRadius="full"
            fontSize="xs"
            mb={3}
          >
            Admission / Partnership Enquiry
          </Badge>
          <Heading size={{ base: "lg", md: "xl" }} fontWeight="extrabold">
            {isLoadingStaffProfile ? (
              <Skeleton
                height="28px"
                width="220px"
                mx="auto"
                startColor="whiteAlpha.400"
                endColor="whiteAlpha.700"
              />
            ) : (
              organizationName
            )}
          </Heading>
          <Text mt={1} fontSize={{ base: "sm", md: "md" }} color="whiteAlpha.900">
            Application Form
          </Text>

          {(staffName || isLoadingStaffProfile) && (
            <Flex
              align="center"
              justify="center"
              gap={3}
              mt={5}
              bg="whiteAlpha.200"
              display="inline-flex"
              px={4}
              py={2}
              borderRadius="full"
            >
              <Avatar size="sm" name={staffName || "Staff"} bg="orange.400" />
              <Box textAlign="left">
                <Text fontSize="xs" color="whiteAlpha.800" lineHeight={1}>
                  Referred by
                </Text>
                {isLoadingStaffProfile ? (
                  <Skeleton
                    height="14px"
                    width="120px"
                    mt={1}
                    startColor="whiteAlpha.400"
                    endColor="whiteAlpha.700"
                  />
                ) : (
                  <Text fontSize="sm" fontWeight="bold">
                    {staffName}
                  </Text>
                )}
              </Box>
            </Flex>
          )}
        </Box>

        {/* ── Form card ────────────────────────────────────────────── */}
        <Box
          bg="white"
          color="black"
          borderBottomRadius="2xl"
          boxShadow="2xl"
          p={{ base: 5, md: 10 }}
        >
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={6}>
              {/* Personal details */}
              <Box>
                <HStack mb={3} color="purple.600">
                  <Icon as={BsPerson} boxSize={4} />
                  <Text {...sectionHeadingCss}>Your Details</Text>
                </HStack>
                <Stack spacing={3}>
                  <FormControl isRequired>
                    <FormLabel>Name</FormLabel>
                    <Controller
                      control={control}
                      name="ownerName"
                      render={({ field }) => (
                        <InputGroup>
                          <InputLeftElement pointerEvents="none">
                            <Icon as={BsPerson} color="purple.400" />
                          </InputLeftElement>
                          <Input
                            {...field}
                            size={fieldSize}
                            bg={inputBg}
                            borderColor={inputBorderColor}
                            placeholder="Full Name"
                          />
                        </InputGroup>
                      )}
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>About Yourself</FormLabel>
                    <Controller
                      control={control}
                      name="aboutYou"
                      render={({ field }) => (
                        <InputGroup>
                          <InputLeftElement pointerEvents="none">
                            <Icon as={BsPersonBadge} color="purple.400" />
                          </InputLeftElement>
                          <Select
                            {...field}
                            pl={10}
                            size={fieldSize}
                            bg={inputBg}
                            borderColor={inputBorderColor}
                            placeholder="Select About Yourself"
                          >
                            {map(LEAD_ADDED_BY_TYPE, (state) => (
                              <option key={state.id} value={state.id}>
                                {state.title}
                              </option>
                            ))}
                          </Select>
                        </InputGroup>
                      )}
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Business/School Name</FormLabel>
                    <Controller
                      control={control}
                      name="schoolName"
                      render={({ field }) => (
                        <InputGroup>
                          <InputLeftElement pointerEvents="none">
                            <Icon as={BsBuilding} color="purple.400" />
                          </InputLeftElement>
                          <Input
                            size={fieldSize}
                            bg={inputBg}
                            borderColor={inputBorderColor}
                            {...field}
                            placeholder="Business/School Name"
                          />
                        </InputGroup>
                      )}
                    />
                  </FormControl>
                </Stack>
              </Box>

              {/* Contact details */}
              <Box>
                <HStack mb={3} color="blue.600">
                  <Icon as={BsTelephone} boxSize={4} />
                  <Text {...sectionHeadingCss}>Contact Details</Text>
                </HStack>
                <Stack spacing={3}>
                  <Flex gap={3} flexDir={{ base: "column", md: "row" }}>
                    <FormControl isRequired>
                      <FormLabel>Mobile</FormLabel>
                      <Controller
                        control={control}
                        name="contact"
                        render={({ field }) => (
                          <InputGroup>
                            <InputLeftElement pointerEvents="none">
                              <Icon as={BsTelephone} color="blue.400" />
                            </InputLeftElement>
                            <Input
                              {...field}
                              placeholder="ex. 9876543210"
                              type="tel"
                              size={fieldSize}
                              bg={inputBg}
                              borderColor={inputBorderColor}
                              maxLength={10}
                              minLength={10}
                              pattern="[6-9]{1}[0-9]{9}"
                            />
                          </InputGroup>
                        )}
                      />
                    </FormControl>
                    <FormControl>
                      <FormLabel>Whatsapp Number</FormLabel>
                      <Controller
                        control={control}
                        name="whatsAppNumber"
                        render={({ field }) => (
                          <InputGroup>
                            <InputLeftElement pointerEvents="none">
                              <Icon as={BsWhatsapp} color="green.500" />
                            </InputLeftElement>
                            <Input
                              {...field}
                              size={fieldSize}
                              bg={inputBg}
                              borderColor={inputBorderColor}
                              placeholder="ex. 9876543210"
                              type="tel"
                              maxLength={10}
                              minLength={10}
                              pattern="{6-9}[1]{0-9}[9]"
                            />
                          </InputGroup>
                        )}
                      />
                    </FormControl>
                  </Flex>

                  <FormControl isRequired>
                    <FormLabel>Email</FormLabel>
                    <Controller
                      control={control}
                      name="email"
                      render={({ field }) => (
                        <InputGroup>
                          <InputLeftElement pointerEvents="none">
                            <Icon as={BsEnvelope} color="blue.400" />
                          </InputLeftElement>
                          <Input
                            {...field}
                            size={fieldSize}
                            bg={inputBg}
                            borderColor={inputBorderColor}
                            placeholder="abc@emample.com"
                            pattern="^([0-9]{9})|([A-Za-z0-9._%\+\-]+@[a-z0-9.\-]+\.[a-z]{2,3})$"
                            type="email"
                          />
                        </InputGroup>
                      )}
                    />
                  </FormControl>
                </Stack>
              </Box>

              {/* Location */}
              <Box>
                <HStack mb={3} color="teal.600">
                  <Icon as={BsGeoAlt} boxSize={4} />
                  <Text {...sectionHeadingCss}>Location</Text>
                </HStack>
                <Stack spacing={3}>
                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
                    <FormControl isRequired>
                      <FormLabel>State</FormLabel>
                      <Controller
                        control={control}
                        name="state"
                        render={({ field }) => (
                          <Select
                            {...field}
                            size={fieldSize}
                            bg={inputBg}
                            borderColor={inputBorderColor}
                            placeholder={
                              isLoadingStates
                                ? "Loading states..."
                                : "Select State"
                            }
                            disabled={isLoadingStates}
                          >
                            {map(states, (state) => (
                              <option
                                key={state.name || state.id}
                                value={state.name}
                              >
                                {state.name}
                              </option>
                            ))}
                          </Select>
                        )}
                      />
                    </FormControl>
                    <FormControl isRequired>
                      <FormLabel>District</FormLabel>
                      <Controller
                        control={control}
                        name="district"
                        render={({ field }) => (
                          <Select
                            {...field}
                            size={fieldSize}
                            bg={inputBg}
                            borderColor={inputBorderColor}
                            placeholder={
                              isLoadingDistricts
                                ? "Loading districts..."
                                : !selectedState
                                ? "Select State first"
                                : "Select District"
                            }
                            disabled={!selectedState || isLoadingDistricts}
                          >
                            {map(districts, (district) => (
                              <option
                                key={district.name || district.id}
                                value={district.name}
                              >
                                {district.name}
                              </option>
                            ))}
                          </Select>
                        )}
                      />
                    </FormControl>
                  </SimpleGrid>

                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
                    <FormControl isRequired>
                      <FormLabel>Area</FormLabel>
                      <Controller
                        control={control}
                        name="area"
                        render={({ field }) => (
                          <Select
                            {...field}
                            size={fieldSize}
                            bg={inputBg}
                            borderColor={inputBorderColor}
                            placeholder={
                              isLoadingAreas
                                ? "Loading areas..."
                                : !selectedDistrict
                                ? "Select District first"
                                : "Select Area"
                            }
                            disabled={!selectedDistrict || isLoadingAreas}
                          >
                            {map(areas, (area) => (
                              <option key={area._id || area.id} value={area.name}>
                                {area.name}
                              </option>
                            ))}
                          </Select>
                        )}
                      />
                    </FormControl>
                    <FormControl>
                      <FormLabel>PinCode</FormLabel>
                      <Controller
                        control={control}
                        name="pincode"
                        render={({ field }) => (
                          <InputGroup>
                            <InputLeftElement pointerEvents="none">
                              <Icon as={BsPin} color="teal.400" />
                            </InputLeftElement>
                            <Input
                              {...field}
                              size={fieldSize}
                              bg="gray.50"
                              borderColor={inputBorderColor}
                              placeholder="Enter 6 digit Pincode"
                              pattern="{0-9}[6]"
                              type="tel"
                              disabled
                              maxLength={6}
                              minLength={6}
                            />
                          </InputGroup>
                        )}
                      />
                    </FormControl>
                  </SimpleGrid>

                  <FormControl>
                    <FormLabel>Address</FormLabel>
                    <Controller
                      control={control}
                      name="schoolAddress"
                      render={({ field }) => (
                        <Textarea
                          {...field}
                          size={fieldSize}
                          bg={inputBg}
                          borderColor={inputBorderColor}
                          placeholder="Enter School Address"
                        />
                      )}
                    />
                  </FormControl>
                </Stack>
              </Box>

              {/* Message */}
              <Box>
                <HStack mb={3} color="orange.500">
                  <Icon as={BsChatDots} boxSize={4} />
                  <Text {...sectionHeadingCss}>Anything Else?</Text>
                </HStack>
                <FormControl>
                  <FormLabel>Message (If any)</FormLabel>
                  <Controller
                    control={control}
                    name="message"
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        size={fieldSize}
                        bg={inputBg}
                        borderColor={inputBorderColor}
                        placeholder="Enter Message"
                      />
                    )}
                  />
                </FormControl>
              </Box>

              <Button
                type="submit"
                size="lg"
                w="full"
                color="white"
                bgGradient="linear(to-r, purple.600, blue.500, teal.400)"
                _hover={{
                  bgGradient: "linear(to-r, purple.700, blue.600, teal.500)",
                }}
                _active={{
                  bgGradient: "linear(to-r, purple.800, blue.700, teal.600)",
                }}
                boxShadow="md"
                isLoading={createLeadStatus === STATUS.FETCHING}
              >
                Submit Application
              </Button>
            </Stack>
          </form>
        </Box>
      </Box>

      {isOpenGreetModal && (
        <GreetingModal isOpen={isOpenGreetModal} onClose={onCloseGreetModal} />
      )}
    </Box>
  );
};
