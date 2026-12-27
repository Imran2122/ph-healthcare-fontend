import { AvatarImage } from "@/components/ui/avatar";
import { Avatar } from "@base-ui/react";
import React from "react";
interface userIntoProps {
  name: string;
  email: string;
  profilePhoto?: string;
}

const UserInformationCell = ({ name, email, profilePhoto }: userIntoProps) => {
  const initial = name
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
    .slice(0, 2);
  return (
    <div className="flex items-center gap-3">
      <Avatar.Root className="h-10 w-10">
        <AvatarImage src={profilePhoto || undefined} alt={name}></AvatarImage>
        <Avatar.Fallback>{initial}</Avatar.Fallback>
      </Avatar.Root>
      <div className="flex flex-col">
        <span className="font-medium text-sm">{name}</span>
        <span className="text-muted-foreground text-sm">{email}</span>
      </div>
    </div>
  );
};

export default UserInformationCell
