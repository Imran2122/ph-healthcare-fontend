"use client";

import { Dialog } from "@base-ui/react/dialog";
import AppField from "@/components/shared/form/AppField";
import AppSubmitButton from "@/components/shared/form/AppSubmitButton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { createDoctor } from "@/services/doctor.services";
import type { ISpecialty } from "@/types/specialty.type";
import {
  ICreateDoctorFormSchema,
  type ICreateDoctorFormValues,
} from "@/zod/doctor.validation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "@tanstack/react-form";
import { X } from "lucide-react";
import { useState } from "react";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Could not create the doctor.";

const CreateDoctorDialog = ({
  open,
  onOpenChange,
  specialties,
  specialtyError,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  specialties: ISpecialty[];
  specialtyError: string | null;
}) => {
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);
  const { mutateAsync, isPending } = useMutation({
    mutationFn: createDoctor,
  });

  const form = useForm({
    defaultValues: {
      password: "",
      name: "",
      email: "",
      profilePhoto: "",
      contactNumber: "",
      address: "",
      registrationNumber: "",
      experience: "",
      gender: "" as ICreateDoctorFormValues["gender"],
      appointmentFee: "",
      qualification: "",
      currentWorkingPlace: "",
      designation: "",
      specialties: [] as string[],
    },
    validators: {
      onSubmit: ICreateDoctorFormSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);

      try {
        const payload = ICreateDoctorFormSchema.parse(value);
        const response = await mutateAsync(payload);

        if (!response.success) {
          setServerError(response.message || "Could not create the doctor.");
          return;
        }

        toast.add({
          title: "Doctor created",
          description: response.message || "The doctor was created successfully.",
          type: "success",
        });
        form.reset();
        onOpenChange(false);
        await queryClient.invalidateQueries({ queryKey: ["doctors"] });
      } catch (error: unknown) {
        setServerError(getErrorMessage(error));
      }
    },
  });

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isPending || nextOpen) {
          onOpenChange(nextOpen);
        }
      }}
      disablePointerDismissal
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
          <Dialog.Popup className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-background p-6 shadow-xl outline-none">
            <Dialog.Close
              disabled={isPending}
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="absolute right-4 top-4"
                  aria-label="Close create doctor form"
                />
              }
            >
              <X aria-hidden="true" />
            </Dialog.Close>

            <div className="mb-6 pr-8">
              <Dialog.Title className="text-xl font-semibold">
                Create doctor
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                Enter the doctor&apos;s details and assign at least one
                specialty.
              </Dialog.Description>
            </div>

            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                event.stopPropagation();
                void form.handleSubmit();
              }}
              className="space-y-5"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <form.Field name="name">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Full name"
                      placeholder="Enter doctor name"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="email">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Email"
                      type="email"
                      placeholder="doctor@example.com"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="password">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Temporary password"
                      type="password"
                      placeholder="At least 6 characters"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="profilePhoto">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Profile photo URL"
                      type="url"
                      placeholder="https://example.com/photo.jpg"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="contactNumber">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Contact number"
                      placeholder="Enter contact number"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="address">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Address"
                      placeholder="Enter address"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="registrationNumber">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Registration number"
                      placeholder="Enter registration number"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="experience">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Experience (years)"
                      type="number"
                      placeholder="0"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="gender">
                  {(field) => (
                    <div className="space-y-1.5">
                      <Label htmlFor={field.name}>Gender</Label>
                      <select
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(
                            event.target.value as ICreateDoctorFormValues["gender"],
                          )
                        }
                        disabled={isPending}
                        aria-invalid={
                          field.state.meta.isTouched &&
                          field.state.meta.errors.length > 0
                        }
                        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
                      >
                        <option value="">Select gender</option>
                        <option value="FEMALE">Female</option>
                        <option value="MALE">Male</option>
                      </select>
                      {field.state.meta.isTouched &&
                        field.state.meta.errors.length > 0 && (
                          <p className="text-sm text-destructive" role="alert">
                            {String(field.state.meta.errors[0])}
                          </p>
                        )}
                    </div>
                  )}
                </form.Field>
                <form.Field name="appointmentFee">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Appointment fee"
                      type="number"
                      placeholder="0"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="qualification">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Qualification"
                      placeholder="e.g. MBBS"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="currentWorkingPlace">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Current working place"
                      placeholder="Hospital or clinic"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="designation">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Designation"
                      placeholder="e.g. Consultant"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
              </div>

              <form.Field name="specialties">
                {(field) => (
                  <fieldset className="space-y-2">
                    <legend className="text-sm font-medium">Specialties</legend>
                    {specialtyError ? (
                      <p className="text-sm text-destructive" role="alert">
                        Could not load specialties: {specialtyError}
                      </p>
                    ) : specialties.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No specialties are available.
                      </p>
                    ) : (
                      <div className="grid max-h-36 gap-2 overflow-y-auto rounded-md border p-3 sm:grid-cols-2">
                        {specialties.map((specialty) => (
                          <Label
                            key={specialty.id}
                            htmlFor={`doctor-specialty-${specialty.id}`}
                            className="cursor-pointer"
                          >
                            <Checkbox
                              id={`doctor-specialty-${specialty.id}`}
                              checked={field.state.value.includes(specialty.id)}
                              onCheckedChange={(checked) => {
                                const selected = field.state.value;
                                field.handleChange(
                                  checked
                                    ? [...selected, specialty.id]
                                    : selected.filter(
                                        (id) => id !== specialty.id,
                                      ),
                                );
                              }}
                              disabled={isPending}
                              aria-invalid={
                                field.state.meta.isTouched &&
                                field.state.meta.errors.length > 0
                              }
                            />
                            {specialty.title}
                          </Label>
                        ))}
                      </div>
                    )}
                    {field.state.meta.isTouched &&
                      field.state.meta.errors.length > 0 && (
                        <p className="text-sm text-destructive" role="alert">
                          {String(field.state.meta.errors[0])}
                        </p>
                      )}
                  </fieldset>
                )}
              </form.Field>

              {serverError && (
                <Alert variant="destructive">
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

              <form.Subscribe
                selector={(state) =>
                  [state.canSubmit, state.isSubmitting] as const
                }
              >
                {([canSubmit, isSubmitting]) => (
                  <AppSubmitButton
                    isPending={isPending || isSubmitting}
                    disabled={!canSubmit}
                    pendingLabel="Creating doctor..."
                  >
                    Create doctor
                  </AppSubmitButton>
                )}
              </form.Subscribe>
            </form>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default CreateDoctorDialog;
