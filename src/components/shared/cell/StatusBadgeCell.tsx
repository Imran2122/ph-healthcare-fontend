import { Badge } from "@/components/ui/badge";
import { userStatus } from "@/types/doctor.type.type";

interface IStatusBadgeCellProps {
  status: userStatus;
}

const StatusBadgeCell = ({ status }: IStatusBadgeCellProps) => {
  const statusStyles = {
    [userStatus.ACTIVE]:
      "border-green-200 bg-green-100 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-400",
    [userStatus.BLOCKED]:
      "border-red-200 bg-red-100 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-400",
    [userStatus.SUSPENDE]:
      "border-yellow-200 bg-yellow-100 text-yellow-700 dark:border-yellow-800 dark:bg-yellow-950 dark:text-yellow-400",
  };

  return (
    <div>
      <Badge
        variant="outline"
        className={statusStyles[status] ?? "border-gray-200 bg-gray-100 text-gray-700"}
      >
        <span className="text-sm capitalize">{status.toLowerCase()}</span>
      </Badge>
    </div>
  );
};

export default StatusBadgeCell;
