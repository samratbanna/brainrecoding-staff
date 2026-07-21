import {
  Box,
  Button,
  Divider,
  Flex,
  HStack,
  IconButton,
  Input,
  InputGroup,
  InputLeftAddon,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Stack,
  Switch,
  Text,
  useClipboard,
} from "@chakra-ui/react";
import { FaFacebook, FaTwitter, FaWhatsapp } from "react-icons/fa";
import {
  FacebookShareButton,
  TwitterShareButton,
  WhatsappShareButton,
} from "react-share";
import { AiOutlineLink } from "react-icons/ai";
import { FiExternalLink } from "react-icons/fi";
import { useState } from "react";
import { map } from "lodash";
import { useLoginStore } from "@/store/login";
import {
  useGetShareLinks,
  useCreateShareLink,
  useToggleShareLink,
} from "@/services/form-builder.service";
import { ErrorAlert, SuccessAlert } from "@/utils/Helper";
import { LoadingContainer } from "@/common/LoadingContainer";
import { EmptyBox } from "@/common/EmptyBox";

const ShareLinkRow = ({ link }) => {
  const url = typeof window !== "undefined" ? `${window.location.origin}/f/${link.token}` : "";
  const { onCopy, hasCopied } = useClipboard(url);
  const { mutate: toggleActive, isPending } = useToggleShareLink({
    onError: (err) => ErrorAlert(err?.message || "Failed to update link"),
  });

  return (
    <Box borderWidth="1px" borderRadius="md" p={3}>
      <HStack justify="space-between" mb={2}>
        <Text fontSize="sm" fontWeight="medium">
          {link.label || "My link"}
        </Text>
        <HStack spacing={2}>
          <Text fontSize="xs" color="gray.500">
            {link.isActive ? "Active" : "Revoked"}
          </Text>
          <Switch
            size="sm"
            isChecked={link.isActive}
            isDisabled={isPending}
            onChange={(e) => toggleActive({ id: link._id, isActive: e.target.checked })}
          />
        </HStack>
      </HStack>
      <HStack mb={2}>
        <FacebookShareButton url={url}>
          <IconButton icon={<FaFacebook />} colorScheme="facebook" size="sm" as="span" />
        </FacebookShareButton>
        <TwitterShareButton url={url}>
          <IconButton icon={<FaTwitter />} colorScheme="twitter" size="sm" as="span" />
        </TwitterShareButton>
        <WhatsappShareButton separator=":: " url={url}>
          <IconButton icon={<FaWhatsapp />} colorScheme="green" size="sm" as="span" />
        </WhatsappShareButton>
        <IconButton
          icon={<FiExternalLink />}
          colorScheme="blue"
          size="sm"
          onClick={() => window.open(url, "_blank")}
          aria-label="Open in new tab"
        />
      </HStack>
      <Flex gap={2}>
        <InputGroup size="sm">
          <InputLeftAddon pointerEvents="none">
            <AiOutlineLink />
          </InputLeftAddon>
          <Input isReadOnly value={url} />
        </InputGroup>
        <Button size="sm" onClick={onCopy}>
          {hasCopied ? "Copied!" : "Copy"}
        </Button>
      </Flex>
    </Box>
  );
};

export const ShareFormLinkModal = ({ isOpen, onClose, form }) => {
  const { userData } = useLoginStore((s) => ({ userData: s.userData }));
  const [label, setLabel] = useState("");

  const { data, isLoading } = useGetShareLinks(form?._id, isOpen && !!form?._id);
  const links = (data?.data || []).filter((l) => l.staffId === userData?._id);

  const { mutate: createLink, isPending: isCreating } = useCreateShareLink({
    onSuccess: () => {
      SuccessAlert("Share link created");
      setLabel("");
    },
    onError: (err) => ErrorAlert(err?.message || "Failed to create link"),
  });

  const handleGenerate = () => {
    createLink({ formId: form._id, staffId: userData?._id, label: label || undefined });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>
          <Box>
            <Text>Share &quot;{form?.name}&quot;</Text>
            <Divider />
          </Box>
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody minH="30vh">
          <Text fontSize="sm" color="gray.500" mb={3}>
            Leads submitted through your links are attributed to you, same as a lead you add
            manually.
          </Text>
          <HStack mb={4}>
            <Input
              size="sm"
              placeholder="Optional label, e.g. Diwali Campaign"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
            <Button size="sm" colorScheme="defaultColor" onClick={handleGenerate} isLoading={isCreating}>
              Generate Link
            </Button>
          </HStack>

          <LoadingContainer loading={isLoading}>
            {links.length === 0 ? (
              <EmptyBox title="No share links yet" desc="Generate one above to get started." />
            ) : (
              <Stack spacing={3}>
                {map(links, (link) => (
                  <ShareLinkRow key={link._id} link={link} />
                ))}
              </Stack>
            )}
          </LoadingContainer>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};
