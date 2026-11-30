import React from "react";
import { avatarColor } from "@/lib/myShift";
import { cn } from "@/lib/utils";

export default function MyShiftClientLine({ client, shift }) {
  const initials = `${client?.first_name?.[0] || ""}${client?.last_name?.[0] || ""}`.toUpperCase();
  const name = client ? `${client.first_name} ${client.last_name}` : shift?.client_name || "Client";

  return (
    <div className="flex min-w-0 items-center gap-2">
      {client?.photo_url ? (
        <img src={client.photo_url} alt={initials} className="h-7 w-7 shrink-0 rounded-full object-cover" />
      ) : (
        <span
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
            avatarColor(client?.id || shift?.client_id)
          )}
        >
          {initials}
        </span>
      )}
      <p className="min-w-0 flex-1 truncate text-xs font-bold">{name}</p>
    </div>
  );
}