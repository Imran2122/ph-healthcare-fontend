import { z } from "zod";

export const IUpdateDoctorPayloadSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  profilePhoto: z.string(),
  contactNumber: z.string(),
  address: z.string(),
  registrationNumber: z.string().trim().min(1, "Registration number is required"),
  experience: z.number().int().min(0),
  appointmentFee: z.number().min(0),
  qualification: z.string().trim().min(1, "Qualification is required"),
  currentWorkingPlace: z.string().trim().min(1, "Working place is required"),
  designation: z.string().trim().min(1, "Designation is required"),
});

const updateDoctorFormFieldsSchema = z.object({
  name: IUpdateDoctorPayloadSchema.shape.name,
  profilePhoto: z.string(),
  contactNumber: z.string(),
  address: z.string(),
  registrationNumber: IUpdateDoctorPayloadSchema.shape.registrationNumber,
  experience: z.string().regex(/^\d+$/, "Experience must be a non-negative whole number"),
  appointmentFee: z
    .string()
    .trim()
    .min(1, "Appointment fee is required")
    .refine(
      (value) => Number.isFinite(Number(value)) && Number(value) >= 0,
      "Appointment fee must be a non-negative number",
    ),
  qualification: IUpdateDoctorPayloadSchema.shape.qualification,
  currentWorkingPlace: IUpdateDoctorPayloadSchema.shape.currentWorkingPlace,
  designation: IUpdateDoctorPayloadSchema.shape.designation,
});

export const IUpdateDoctorFormSchema = updateDoctorFormFieldsSchema.transform(
  (values) =>
    IUpdateDoctorPayloadSchema.parse({
      ...values,
      experience: Number(values.experience),
      appointmentFee: Number(values.appointmentFee),
    }),
);

export type IUpdateDoctorPayload = z.infer<
  typeof IUpdateDoctorPayloadSchema
>;
export type IUpdateDoctorFormValues = z.input<
  typeof IUpdateDoctorFormSchema
>;
