"use client";

import DataTable from "@/components/shared/table/DataTable";
import { Button } from "@/components/ui/button";
import { getDoctors } from "@/services/doctor.services";
import { getSpecialties } from "@/services/specialty.services";
import type { IDoctor } from "@/types/doctor.type.type";
import useManagementTable, {
  type ManagementTableFilterBinding,
} from "@/hooks/useManagementTable";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import CreateDoctorDialog from "./CreateDoctorDialog";
import DeleteDoctorDialog from "./DeleteDoctorDialog";
import EditDoctorDialog from "./EditDoctorDialog";
import ViewDoctorDialog from "./ViewDoctorDialog";
import { doctorColumns } from "./doctorColumns";

const sortFieldByColumnId: Record<string, string> = {
  specialties: "specialties._count",
  status: "user.status",
};

const columnIdBySortField: Record<string, string> = {
  "specialties._count": "specialties",
  "user.status": "status",
};

const filterBindings: ManagementTableFilterBinding[] = [
  {
    id: "specialties",
    type: "multi-select",
    param: "specialties.specialty.title",
  },
  { id: "gender", type: "single-select", param: "gender" },
  {
    id: "appointmentFee",
    type: "range",
    minParam: "appointmentFee[gte]",
    maxParam: "appointmentFee[lte]",
  },
];

const DoctorsTable = ({
  queryString,
  queryParamsObject,
  specialtyPrefetchError,
}: {
  queryString: string;
  queryParamsObject: {
    [key: string]: string | string[] | undefined;
  };
  specialtyPrefetchError: string | null;
}) => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [doctorToView, setDoctorToView] = useState<IDoctor | null>(null);
  const [doctorToEdit, setDoctorToEdit] = useState<IDoctor | null>(null);
  const [doctorToDelete, setDoctorToDelete] = useState<IDoctor | null>(null);
  const managementTable = useManagementTable({
    queryKey: ["doctors"],
    queryParams: queryParamsObject,
    queryString,
    queryFn: getDoctors,
    sortFieldByColumnId,
    columnIdBySortField,
    filterBindings,
  });
  const {
    data: specialtyResponse,
    error: specialtyError,
  } = useQuery({
    queryKey: ["specialties"],
    queryFn: getSpecialties,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 6,
    retry: false,
    enabled: !specialtyPrefetchError,
  });

  const filterDefinitions = [
    {
      id: "specialties",
      label: "Specialty",
      type: "multi-select" as const,
      options: (specialtyResponse?.data ?? []).map(({ title }) => ({
        label: title,
        value: title,
      })),
    },
    {
      id: "gender",
      label: "Gender",
      type: "single-select" as const,
      options: [
        { label: "Female", value: "FEMALE" },
        { label: "Male", value: "MALE" },
        { label: "Other", value: "OTHER" },
      ],
    },
    {
      id: "appointmentFee",
      label: "Appointment fee",
      type: "range" as const,
      minPlaceholder: "Min",
      maxPlaceholder: "Max",
    },
  ];

  const handleVied = (doctor: IDoctor) => {
    setDoctorToView(doctor);
  };
  const handleEdit = (doctor: IDoctor) => {
    setDoctorToEdit(doctor);
  };
  const handleDelete = (doctor: IDoctor) => {
    setDoctorToDelete(doctor);
  };

  return (
    <>
      {specialtyError && (
        <p className="mb-3 text-sm text-destructive" role="alert">
          Could not load specialty filter options: {specialtyError.message}
        </p>
      )}
      {specialtyPrefetchError && (
        <p className="mb-3 text-sm text-destructive" role="alert">
          Could not load specialty filter options: {specialtyPrefetchError}
        </p>
      )}
      <DataTable
        data={managementTable.data}
        columns={doctorColumns}
        isLoading={managementTable.isLoading}
        emptyMessage="No Docotr Found"
        toolbarActions={
          <Button type="button" onClick={() => setIsCreateDialogOpen(true)}>
            <Plus aria-hidden="true" />
            Create doctor
          </Button>
        }
        pagination={managementTable.pagination}
        actions={{
          onView: handleVied,
          onDelete: handleDelete,
          onEdit: handleEdit,
        }}
        sorting={managementTable.sorting}
        search={{
          ...managementTable.search,
          placeholder: "Search doctors...",
        }}
        filters={{
          ...managementTable.filters,
          definitions: filterDefinitions,
        }}
      />
      <CreateDoctorDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        specialties={specialtyResponse?.data ?? []}
        specialtyError={
          specialtyError?.message ?? specialtyPrefetchError
        }
      />
      {doctorToView && (
        <ViewDoctorDialog
          open={doctorToView !== null}
          onOpenChange={(open) => {
            if (!open) {
              setDoctorToView(null);
            }
          }}
          doctor={doctorToView}
        />
      )}
      {doctorToEdit && (
        <EditDoctorDialog
          open={doctorToEdit !== null}
          onOpenChange={(open) => {
            if (!open) {
              setDoctorToEdit(null);
            }
          }}
          doctor={doctorToEdit}
        />
      )}
      {doctorToDelete && (
        <DeleteDoctorDialog
          open={doctorToDelete !== null}
          onOpenChange={(open) => {
            if (!open) {
              setDoctorToDelete(null);
            }
          }}
          doctor={doctorToDelete}
        />
      )}
    </>
  );
};

export default DoctorsTable;
