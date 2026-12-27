import { z } from "zod";

export const ICreateDoctorPayloadSchema = z.object({
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(20, "Password must be at most 20 characters"),
  doctor: z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    email: z.email("Enter a valid email address"),
    profilePhoto: z.url("Enter a valid profile photo URL").optional(),
    contactNumber: z.string().optional(),
    address: z.string().optional(),
    registrationNumber: z
      .string()
      .trim()
      .min(1, "Registration number is required"),
    experience: z.number().int().nonnegative().optional(),
    gender: z.enum(["MALE", "FEMALE"]),
    appointmentFee: z.number().nonnegative("Fee cannot be negative"),
    qualification: z
      .string()
      .trim()
      .min(2, "Qualification must be at least 2 characters")
      .max(50, "Qualification must be at most 50 characters"),
    currentWorkingPlace: z
      .string()
      .trim()
      .min(2, "Working place must be at least 2 characters")
      .max(50, "Working place must be at most 50 characters"),
    designation: z
      .string()
      .trim()
      .min(2, "Designation must be at least 2 characters")
      .max(50, "Designation must be at most 50 characters"),
  }),
  specialties: z
    .array(z.uuid("Select a valid specialty"))
    .min(1, "Select at least one specialty"),
});

const doctorFormFieldsSchema = z.object({
  password: ICreateDoctorPayloadSchema.shape.password,
  name: ICreateDoctorPayloadSchema.shape.doctor.shape.name,
  email: ICreateDoctorPayloadSchema.shape.doctor.shape.email,
  profilePhoto: z.union([
    z.literal(""),
    z.url("Enter a valid profile photo URL"),
  ]),
  contactNumber: z.string(),
  address: z.string(),
  registrationNumber:
    ICreateDoctorPayloadSchema.shape.doctor.shape.registrationNumber,
  experience: z
    .string()
    .refine(
      (value) =>
        value === "" ||
        (/^\d+$/.test(value) && Number.isSafeInteger(Number(value))),
      "Experience must be a non-negative whole number",
    ),
  gender: z.union([z.literal(""), z.enum(["MALE", "FEMALE"])]),
  appointmentFee: z
    .string()
    .trim()
    .min(1, "Appointment fee is required")
    .refine(
      (value) =>
        Number.isFinite(Number(value)) &&
        Number(value) >= 0,
      "Appointment fee must be a non-negative number",
    ),
  qualification: ICreateDoctorPayloadSchema.shape.doctor.shape.qualification,
  currentWorkingPlace:
    ICreateDoctorPayloadSchema.shape.doctor.shape.currentWorkingPlace,
  designation: ICreateDoctorPayloadSchema.shape.doctor.shape.designation,
  specialties: ICreateDoctorPayloadSchema.shape.specialties,
});

export const ICreateDoctorFormSchema = doctorFormFieldsSchema.transform(
  (values, context) => {
    if (!values.gender) {
      context.addIssue({
        code: "custom",
        message: "Select a gender",
        path: ["gender"],
      });
      return z.NEVER;
    }

    return ICreateDoctorPayloadSchema.parse({
      password: values.password,
      doctor: {
        name: values.name,
        email: values.email,
        ...(values.profilePhoto ? { profilePhoto: values.profilePhoto } : {}),
        ...(values.contactNumber.trim()
          ? { contactNumber: values.contactNumber.trim() }
          : {}),
        ...(values.address.trim()
          ? { address: values.address.trim() }
          : {}),
        registrationNumber: values.registrationNumber,
        ...(values.experience ? { experience: Number(values.experience) } : {}),
        gender: values.gender,
        appointmentFee: Number(values.appointmentFee),
        qualification: values.qualification,
        currentWorkingPlace: values.currentWorkingPlace,
        designation: values.designation,
      },
      specialties: values.specialties,
    });
  },
);

export type ICreateDoctorPayload = z.infer<
  typeof ICreateDoctorPayloadSchema
>;
export type ICreateDoctorFormValues = z.input<typeof ICreateDoctorFormSchema>;
