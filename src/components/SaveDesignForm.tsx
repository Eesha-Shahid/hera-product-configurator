import { Button, TextInput, Checkbox } from "@mantine/core";
import { useForm } from "@mantine/form";
import { zodResolver } from "mantine-form-zod-resolver";
import { z } from "zod";
import PhoneInput from "./Input/PhoneInput";
import { isValidPhoneNumber } from "react-phone-number-input";

type FormValues = z.infer<typeof schema>;

type Props = {
  onSubmit: (values: FormValues) => void;
  isSubmitting?: boolean;
};
const schema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().email({ message: "Invalid email" }),
  phone: z
    .string()
    .min(1, { message: "Phone number is required" })
    .refine(isValidPhoneNumber, {
      message: "Invalid phone number",
    }),
  consent: z.literal(true, {
    errorMap: () => ({ message: "You must agree to the PDPA consent." }),
  }),
});

const SaveDesignForm: React.FC<Props> = ({ onSubmit, isSubmitting }) => {
  const form = useForm({
    initialValues: {
      name: "",
      phone: "",
      email: "",
      consent: true,
    },
    validate: zodResolver(schema),
  });
  return (
    <form
      onSubmit={form.onSubmit((values) => {
        return onSubmit(values as FormValues);
      })}
      className="flex flex-col gap-4"
    >
      <TextInput
        label="Name"
        placeholder="Your name"
        required
        key={form.key("name")}
        {...form.getInputProps("name")}
      />
      <TextInput
        label="Email"
        placeholder="your@email.com"
        required
        key={form.key("email")}
        {...form.getInputProps("email")}
      />
      <PhoneInput
        label="Phone Number"
        placeholder="Your Phone Number"
        required
        inputComponent={TextInput}
        inputKey={form.key("phone")}
        {...form.getInputProps("phone")}
      />
      <Checkbox
        className="items-start bg-gray-100 p-3 my-3 rounded-md"
        label={
          <p className="text-sm text-gray-600 leading-relaxed text-justify">
            <strong className="text-gray-700">PDPA Consent.</strong>
            <strong className="text-red-500 px-1">*</strong>
            By providing your personal information, you agree to receive updates, messages, and marketing promotions from Saniquo Pte Ltd (HERA Bathroom). We respect your privacy and will use your data solely for these purposes. You may withdraw your consent at any time by contacting us, or by following the "unsubscribe" instructions in our communications.
          </p>
        }
        {...form.getInputProps("consent", { type: "checkbox" })}
      />
      <Button type="submit" disabled={isSubmitting}>
        Save Design
      </Button>
    </form>
  );
};

export default SaveDesignForm;
