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
import React from "react";
import { Controller } from "react-hook-form";
import { map } from "lodash";

export const DynamicFormFields = ({ fields, control, errors }) => {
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
