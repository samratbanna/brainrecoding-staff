import { LoadingContainer } from "@/common/LoadingContainer";
import { STATUS } from "@/constant";
import {
  Box,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Text,
  Tag,
} from "@chakra-ui/react";
import { find, join, map, sortBy } from "lodash";
import { useEffect, useState } from "react";
import { useLeadStore } from "@/store/lead";
import dayjs from "dayjs";
import { useGetForm } from "@/services/form-builder.service";

// Value for a form-defined field, read off the Lead. standardField-mapped
// fields (ownerName/contact/whatsAppNumber/email/schoolName/schoolAddress/
// schoolMedium/state/district/area/pincode) map 1:1 onto real Lead
// properties; everything else is a custom field matched by key.
const getFormFieldValue = (field, lead) => {
  if (field?.standardField) {
    return lead?.[field.standardField];
  }
  const customField = find(lead?.customFields, (cf) => cf.key === field?.key);
  return customField?.value;
};

export const LeadDrawer = ({ isOpen, onClose, leadsId }) => {
  const [staffLead, setStaffLead] = useState();

  const { getLeadsStatus, leadsDetails } = useLeadStore((s) => ({
    getLeadsStatus: s.getLeadsStatus,
    leadsDetails: s.leadsDetails,
  }));

  useEffect(() => {
    if (leadsDetails) {
      setStaffLead(find(leadsDetails.docs, (lead) => lead._id === leadsId));
    }
  }, [leadsDetails, leadsId]);

  const { data: formResponse } = useGetForm(
    staffLead?.formId,
    !!staffLead?.formId,
  );
  const form = formResponse?.data;

  let {
    ownerName,
    contact,
    email,
    status,
    whatsAppNumber,
    totalStudent,
    state,
    district,
    tehsil,
    aboutYou,
    createdAt,
    customFields,
    message,
    leadSource,
  } = staffLead || {};
  console.log("staffLead", staffLead);

  return (
    <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
      <DrawerOverlay />
      <DrawerContent>
        <DrawerCloseButton />
        <DrawerHeader>Lead Details</DrawerHeader>
        <DrawerBody>
          <LoadingContainer loading={getLeadsStatus === STATUS.FETCHING}>
            {staffLead?.formId ? (
              <>
                {map(sortBy(form?.fields, "order"), (field) => (
                  <DataValue
                    key={field.key}
                    title={field.label}
                    value={getFormFieldValue(field, staffLead)}
                  />
                ))}
                <DataValue
                  title="Lead Assigned At"
                  value={staffLead?.assignedAt ? dayjs(staffLead?.assignedAt).format("DD MMM, YYYY hh:mm a") : ''}
                />
              </>
            ) : (
              <>
                <DataValue title="Name" value={ownerName} />
                <DataValue title="School Name" value={staffLead?.schoolName} />
                <DataValue title="Contact" value={contact} />
                <DataValue title="WhatsApp Number" value={whatsAppNumber} />
                <DataValue title="About You" value={aboutYou} />
                <DataValue title="message" value={message} />
                <DataValue title="Lead Source" value={leadSource} />
                <DataValue title="Remark" value={staffLead?.remark} />
                <DataValue title="Email" value={email} />
                <DataValue title="Total Student" value={totalStudent} />
                <DataValue title="5th Class Fees" value={staffLead?.fees} />
                <DataValue title="Board" value={staffLead?.schoolType} />
                <DataValue title="Medium" value={staffLead?.schoolMedium} />
                <DataValue title="Modal" value={staffLead?.leadType} />
                <DataValue title="Status" value={status} />
                <DataValue
                  title="Lead Assigned At"
                  value={staffLead?.assignedAt ? dayjs(staffLead?.assignedAt).format("DD MMM, YYYY hh:mm a") : ''}
                />
                <DataValue
                  title="Address"
                  value={join(
                    [
                      staffLead?.schoolAddress,
                      state,
                      district,
                      tehsil,
                      staffLead?.pincode,
                    ],
                    ", ",
                  )}
                />
                {/* <WhatsAppFlowSection leadId={staffLead?._id} /> */}
                {/* {map(customFields, (field) => (
                  <DataValue key={field.id} title={field.key} value={field.value} />
                ))} */}
              </>
            )}
          </LoadingContainer>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
};

const DataValue = ({ title, value }) => {
  return value ? (
    <Box my={2}>
      <Text fontSize={16} color={"#0081F8"} fontWeight="bold">
        {title}
      </Text>
      <Text>{value}</Text>
    </Box>
  ) : null;
};
