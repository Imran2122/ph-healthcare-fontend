"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "@/components/ui/toast";
import { deleteDoctor } from "@/services/doctor.services";
import type { IDoctor } from "@/types/doctor.type.type";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Could not delete the doctor.";

const DeleteDoctorDialog = ({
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
    mutationFn: () => deleteDoctor(doctor.id),
  });

  const handleDelete = async () => {
    setServerError(null);

    try {
      const response = await mutateAsync();
      if (!response.success) {
        setServerError(response.message || "Could not delete the doctor.");
        return;
      }

      toast.add({
        title: "Doctor deleted",
        description: response.message || "The doctor was deleted successfully.",
        type: "success",
      });
      onOpenChange(false);
      await queryClient.invalidateQueries({ queryKey: ["doctors"] });
    } catch (error: unknown) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isPending || nextOpen) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete doctor?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete {doctor.name}&apos;s doctor record.
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {serverError && (
          <Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={() => void handleDelete()}
          >
            {isPending ? "Deleting..." : "Delete doctor"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteDoctorDialog;
