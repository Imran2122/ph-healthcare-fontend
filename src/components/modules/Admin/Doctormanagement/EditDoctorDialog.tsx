"use client";

import { Dialog } from "@base-ui/react/dialog";
import AppField from "@/components/shared/form/AppField";
import AppSubmitButton from "@/components/shared/form/AppSubmitButton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { updateDoctor } from "@/services/doctor.services";
import type { IDoctor } from "@/types/doctor.type.type";
import {
  IUpdateDoctorFormSchema,
  type IUpdateDoctorFormValues,
} from "@/zod/doctor-update.validation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "@tanstack/react-form";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Could not update the doctor.";

const getFormValues = (doctor: IDoctor): IUpdateDoctorFormValues => ({
  name: doctor.name ?? "",
  profilePhoto: doctor.profilePhoto ?? "",
  contactNumber: doctor.contactNumber ?? "",
  address: doctor.address ?? "",
  registrationNumber: doctor.registrationNumber ?? "",
  experience: String(doctor.experience ?? 0),
  appointmentFee: String(doctor.appointmentFee ?? 0),
  qualification: doctor.qualification ?? "",
  currentWorkingPlace: doctor.currentWorkingPlace ?? "",
  designation: doctor.designation ?? "",
});

const EditDoctorDialog = ({
  open,
  onOpenChange,
  doctor,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctor: IDoctor;
}) => {
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);
  const { mutateAsync, isPending } = useMutation({
    mutationFn: (payload: IUpdateDoctorFormValues) =>
      updateDoctor(doctor.id, IUpdateDoctorFormSchema.parse(payload)),
  });

  const form = useForm({
    defaultValues: getFormValues(doctor),
    validators: {
      onSubmit: IUpdateDoctorFormSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);

      try {
        const response = await mutateAsync(value);
        if (!response.success) {
          setServerError(response.message || "Could not update the doctor.");
          return;
        }

        toast.add({
          title: "Doctor updated",
          description: response.message || "The doctor was updated successfully.",
          type: "success",
        });
        onOpenChange(false);
        await queryClient.invalidateQueries({ queryKey: ["doctors"] });
      } catch (error: unknown) {
        setServerError(getErrorMessage(error));
      }
    },
  });

  useEffect(() => {
    if (open) {
      form.reset(getFormValues(doctor));
    }
  }, [doctor, form, open]);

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
                  aria-label="Close edit doctor form"
                />
              }
            >
              <X aria-hidden="true" />
            </Dialog.Close>

            <div className="mb-6 pr-8">
              <Dialog.Title className="text-xl font-semibold">
                Edit doctor
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                Update the doctor&apos;s details.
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
                    <AppField field={field} label="Full name" disabled={isPending} />
                  )}
                </form.Field>
                <form.Field name="profilePhoto">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Profile photo URL"
                      type="url"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="contactNumber">
                  {(field) => (
                    <AppField field={field} label="Contact number" disabled={isPending} />
                  )}
                </form.Field>
                <form.Field name="address">
                  {(field) => (
                    <AppField field={field} label="Address" disabled={isPending} />
                  )}
                </form.Field>
                <form.Field name="registrationNumber">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Registration number"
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
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="appointmentFee">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Appointment fee"
                      type="number"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="qualification">
                  {(field) => (
                    <AppField field={field} label="Qualification" disabled={isPending} />
                  )}
                </form.Field>
                <form.Field name="currentWorkingPlace">
                  {(field) => (
                    <AppField
                      field={field}
                      label="Current working place"
                      disabled={isPending}
                    />
                  )}
                </form.Field>
                <form.Field name="designation">
                  {(field) => (
                    <AppField field={field} label="Designation" disabled={isPending} />
                  )}
                </form.Field>
              </div>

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
                    pendingLabel="Updating doctor..."
                  >
                    Save changes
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

export default EditDoctorDialog;
