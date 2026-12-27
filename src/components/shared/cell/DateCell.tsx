import { format, isValid } from "date-fns";

interface DateCellProps {
  date: string | Date;
  formatString?: string;
}

const DateCell = ({ date, formatString }: DateCellProps) => {
  if (!date) return <span className="text-sm text-muted-foreground">-</span>;

  const parsedDate = new Date(date);
  if (!isValid(parsedDate))
    return <span className="text-sm text-muted-foreground">-</span>;

  const formattedDate = format(parsedDate, formatString || "MMM dd, yyyy");

  return <span className="text-sm">{formattedDate}</span>;
};

export default DateCell;
