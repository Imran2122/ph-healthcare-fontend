import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getIconComponensts } from "@/lib/iconMapper";
import { cn } from "cn";
import { createElement } from "react";

interface StatsCardProps {
  title: string;
  value: string | number;
  iconName?: string;
  description?: string;
  className?: string;
}

const StatsCard = ({
  title,
  iconName,
  className,
  value,
  description,
}: StatsCardProps) => {
  return (
    <Card
      className={cn(
        "h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
        className,
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-1">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {iconName &&
            createElement(getIconComponensts(iconName), {
              className: "size-5",
            })}
        </div>
      </CardHeader>
      <CardContent className="gap-1">
        <div className="text-3xl font-semibold tracking-tight">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </CardContent>
    </Card>
  );
};

export default StatsCard;
