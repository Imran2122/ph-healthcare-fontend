"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDoctorById } from "@/services/doctor.services";
import type { IDoctor } from "@/types/doctor.type.type";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Star, X } from "lucide-react";

const valueOrFallback = (value: string | number | null | undefined) =>
  value === null || value === undefined || value === "" ? "Not provided" : value;

const ViewDoctorDialog = ({
  open,
  onOpenChange,
  doctor,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctor: IDoctor;
}) => {
  const {
    data: response,
    error,
    isLoading,
  } = useQuery({
    queryKey: ["doctor-profile", doctor.id],
    queryFn: () => getDoctorById(doctor.id),
    enabled: open,
    retry: false,
  });
  const profile = response?.data;
  const requestError =
    error?.message ??
    (response && !response.success ? response.message : null);
  const doctorName = profile?.name ?? doctor.name;
  const initials = doctorName
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
    .slice(0, 2);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
          <Dialog.Popup className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-background p-6 shadow-xl outline-none">
            <Dialog.Close
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="absolute right-4 top-4"
                  aria-label="Close doctor profile"
                />
              }
            >
              <X aria-hidden="true" />
            </Dialog.Close>

            <div className="mb-6 pr-10">
              <Dialog.Title className="text-xl font-semibold">
                Doctor profile
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                Doctor details and related account information.
              </Dialog.Description>
            </div>

            {isLoading ? (
              <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                Loading doctor profile...
              </div>
            ) : requestError ? (
              <p className="py-8 text-center text-sm text-destructive" role="alert">
                Could not load doctor profile: {requestError}
              </p>
            ) : !profile ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Doctor profile is unavailable.
              </p>
            ) : (
              <div className="space-y-5">
                <Card>
                  <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center">
                    <Avatar size="lg" className="size-16">
                      <AvatarImage
                        src={profile.profilePhoto || undefined}
                        alt={doctorName}
                      />
                      <AvatarFallback>{initials || "DR"}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-xl font-semibold">{doctorName}</h2>
                      <p className="text-sm text-muted-foreground">
                        {valueOrFallback(profile.email)}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Badge variant="secondary">
                          {profile.user?.status ?? "Status unavailable"}
                        </Badge>
                        <Badge variant="outline">
                          {valueOrFallback(profile.designation)}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-medium">
                      <Star
                        className="size-4 fill-yellow-400 text-yellow-400"
                        aria-hidden="true"
                      />
                      {profile.averageRating?.toFixed(1) ?? "No rating"}
                    </div>
                  </CardContent>
                </Card>

                <div className="grid gap-4 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Doctor information</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                      <Detail label="Contact number" value={profile.contactNumber} />
                      <Detail label="Address" value={profile.address} />
                      <Detail
                        label="Registration number"
                        value={profile.registrationNumber}
                      />
                      <Detail
                        label="Experience"
                        value={
                          profile.experience === undefined
                            ? undefined
                            : `${profile.experience} years`
                        }
                      />
                      <Detail label="Qualification" value={profile.qualification} />
                      <Detail
                        label="Working place"
                        value={profile.currentWorkingPlace}
                      />
                      <Detail label="Appointment fee" value={profile.appointmentFee} />
                      <Detail label="Gender" value={profile.gender} />
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>User account</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                      <Detail label="Account email" value={profile.email} />
                      <Detail label="Account status" value={profile.user?.status} />
                      <Detail label="Doctor ID" value={String(profile.id)} />
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Specialties</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    {profile.specialties?.length ? (
                      profile.specialties.map(({ specialtyId, specialty }) => (
                        <Badge key={specialtyId} variant="secondary">
                          {specialty.title}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No specialties assigned.
                      </p>
                    )}
                  </CardContent>
                </Card>

                <div className="grid gap-4 md:grid-cols-3">
                  {[
                    ["Reviews", "Review records"],
                    ["Appointments", "Appointment records"],
                    ["Doctor schedules", "Schedule records"],
                  ].map(([title, recordType]) => (
                    <Card key={title}>
                      <CardHeader>
                        <CardTitle>{title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          {recordType} are not included in the current doctor
                          profile response.
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

const Detail = ({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) => (
  <div className="min-w-0">
    <p className="text-xs font-medium text-muted-foreground">{label}</p>
    <p className="mt-1 break-words text-sm">{valueOrFallback(value)}</p>
  </div>
);

export default ViewDoctorDialog;
