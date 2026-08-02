import {
  Checkbox,
  CheckboxGroup,
  FormControl,
  FormErrorMessage,
  FormLabel,
  Input,
  NumberInput,
  NumberInputField,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Switch,
  Textarea,
} from "@chakra-ui/react";
import React, { useEffect, useMemo } from "react";
import { Controller, useWatch } from "react-hook-form";
import { find, map } from "lodash";
import {
  useGetAreas,
  useGetDistricts,
  useGetStates,
} from "@/services/state.service";

export const DynamicFormFields = ({ fields, control, errors, setValue }) => {
  // Standard-mapped location fields (if this form has them) need live
  // cascading State -> District -> Area dropdowns bound to real _ids,
  // since the backend expects real ObjectIds for these standardFields.
  const stateField = useMemo(
    () => find(fields, (f) => f.standardField === "state"),
    [fields]
  );
  const districtField = useMemo(
    () => find(fields, (f) => f.standardField === "district"),
    [fields]
  );
  const areaField = useMemo(
    () => find(fields, (f) => f.standardField === "area"),
    [fields]
  );

  const selectedStateId = useWatch({
    control,
    name: stateField?.key || "__no_state_field__",
  });
  const selectedDistrictId = useWatch({
    control,
    name: districtField?.key || "__no_district_field__",
  });

  const { data: states = [], isLoading: isLoadingStates } = useGetStates(
    !!stateField
  );
  const { data: districts = [], isLoading: isLoadingDistricts } =
    useGetDistricts(selectedStateId, !!districtField && !!selectedStateId);
  const { data: areas = [], isLoading: isLoadingAreas } = useGetAreas(
    selectedStateId,
    selectedDistrictId,
    !!areaField && !!selectedStateId && !!selectedDistrictId
  );

  // Reset dependent location fields when their parent selection changes
  useEffect(() => {
    if (selectedStateId && setValue) {
      if (districtField) setValue(districtField.key, "");
      if (areaField) setValue(areaField.key, "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStateId]);

  useEffect(() => {
    if (selectedDistrictId && setValue) {
      if (areaField) setValue(areaField.key, "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDistrictId]);

  return (
    <>
      {map(fields, (field) => {
        if (field.isActive === false) return null;

        const rules = {
          required: field.required,
        };
        if (
          field.pattern &&
          ["text", "tel", "email"].includes(field.fieldType)
        ) {
          rules.pattern = new RegExp(field.pattern);
        }
        if (field.maxLength) {
          rules.maxLength = field.maxLength;
        }

        const fieldError = errors?.[field.key];

        return (
          <FormControl
            key={field.key}
            isRequired={field.required}
            isInvalid={!!fieldError}
            mt={3}
          >
            <FormLabel>{field.label}</FormLabel>
            {field.standardField === "state" ? (
              <Controller
                control={control}
                name={field.key}
                rules={rules}
                defaultValue=""
                render={({ field: rhfField }) => (
                  <Select
                    {...rhfField}
                    size="sm"
                    placeholder={
                      isLoadingStates ? "Loading states..." : "Select State"
                    }
                    disabled={isLoadingStates}
                  >
                    {map(states, (state) => (
                      <option
                        key={state._id || state.id}
                        value={state._id || state.id}
                      >
                        {state.name}
                      </option>
                    ))}
                  </Select>
                )}
              />
            ) : field.standardField === "district" ? (
              <Controller
                control={control}
                name={field.key}
                rules={rules}
                defaultValue=""
                render={({ field: rhfField }) => (
                  <Select
                    {...rhfField}
                    size="sm"
                    placeholder={
                      isLoadingDistricts
                        ? "Loading districts..."
                        : !selectedStateId
                        ? "Select State first"
                        : "Select District"
                    }
                    disabled={!selectedStateId || isLoadingDistricts}
                  >
                    {map(districts, (district) => (
                      <option
                        key={district._id || district.id}
                        value={district._id || district.id}
                      >
                        {district.name}
                      </option>
                    ))}
                  </Select>
                )}
              />
            ) : field.standardField === "area" ? (
              <Controller
                control={control}
                name={field.key}
                rules={rules}
                defaultValue=""
                render={({ field: rhfField }) => (
                  <Select
                    {...rhfField}
                    size="sm"
                    placeholder={
                      isLoadingAreas
                        ? "Loading areas..."
                        : !selectedDistrictId
                        ? "Select District first"
                        : "Select Area"
                    }
                    disabled={!selectedDistrictId || isLoadingAreas}
                  >
                    {map(areas, (area) => (
                      <option
                        key={area._id || area.id}
                        value={area._id || area.id}
                      >
                        {area.name}
                      </option>
                    ))}
                  </Select>
                )}
              />
            ) : (
              <Controller
                control={control}
                name={field.key}
                rules={rules}
                defaultValue={
                  field.fieldType === "checkbox" ||
                  field.fieldType === "multiselect"
                    ? []
                    : field.fieldType === "switch"
                    ? false
                    : ""
                }
                render={({ field: rhfField }) => {
                  switch (field.fieldType) {
                  case "text":
                  case "tel":
                  case "email":
                    return (
                      <Input
                        {...rhfField}
                        size="sm"
                        type={field.fieldType}
                        maxLength={field.maxLength}
                      />
                    );
                  case "number":
                    return (
                      <NumberInput
                        size="sm"
                        value={rhfField.value}
                        onChange={(valueString) =>
                          rhfField.onChange(valueString)
                        }
                      >
                        <NumberInputField
                          onBlur={rhfField.onBlur}
                          name={rhfField.name}
                        />
                      </NumberInput>
                    );
                  case "date":
                    return (
                      <Input {...rhfField} size="sm" type="date" />
                    );
                  case "textarea":
                    return <Textarea {...rhfField} size="sm" />;
                  case "select":
                    return (
                      <Select {...rhfField} size="sm" placeholder="Select">
                        {map(field.options, (option) => (
                          <option key={option.name} value={option.name}>
                            {option.name}
                          </option>
                        ))}
                      </Select>
                    );
                  case "radio":
                    return (
                      <RadioGroup
                        value={rhfField.value}
                        onChange={rhfField.onChange}
                      >
                        <Stack direction="row" wrap="wrap">
                          {map(field.options, (option) => (
                            <Radio key={option.name} value={option.name}>
                              {option.name}
                            </Radio>
                          ))}
                        </Stack>
                      </RadioGroup>
                    );
                  case "checkbox":
                  case "multiselect":
                    return (
                      <CheckboxGroup
                        value={rhfField.value}
                        onChange={rhfField.onChange}
                      >
                        <Stack direction="row" wrap="wrap">
                          {map(field.options, (option) => (
                            <Checkbox key={option.name} value={option.name}>
                              {option.name}
                            </Checkbox>
                          ))}
                        </Stack>
                      </CheckboxGroup>
                    );
                  case "switch":
                    return (
                      <Switch
                        isChecked={rhfField.value}
                        onChange={(e) => rhfField.onChange(e.target.checked)}
                      />
                    );
                  default:
                    return <Input {...rhfField} size="sm" />;
                  }
                }}
              />
            )}
            {fieldError && (
              <FormErrorMessage>
                {fieldError.type === "pattern"
                  ? "Invalid format"
                  : `${field.label} is required`}
              </FormErrorMessage>
            )}
          </FormControl>
        );
      })}
    </>
  );
};
