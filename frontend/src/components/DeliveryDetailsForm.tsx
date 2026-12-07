import { MapPin } from "lucide-react";
import type { Address } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const fields: {
  key: keyof Address;
  label: string;
  placeholder: string;
  autoComplete: string;
  optional?: boolean;
  wide?: boolean;
}[] = [
  { key: "full_name", label: "Full name", placeholder: "Name for delivery", autoComplete: "name" },
  { key: "phone", label: "Phone number", placeholder: "10-digit mobile number", autoComplete: "tel" },
  { key: "line1", label: "House / street address", placeholder: "House number, street, area", autoComplete: "address-line1", wide: true },
  { key: "line2", label: "Landmark (optional)", placeholder: "Nearby landmark", autoComplete: "address-line2", optional: true, wide: true },
  { key: "city", label: "City", placeholder: "City", autoComplete: "address-level2" },
  { key: "state", label: "State", placeholder: "State", autoComplete: "address-level1" },
  { key: "pincode", label: "Pincode", placeholder: "6-digit pincode", autoComplete: "postal-code" },
];

export function DeliveryDetailsForm({
  address,
  onChange,
  compact = false,
}: {
  address: Address;
  onChange: (address: Address) => void;
  compact?: boolean;
}) {
  return (
    <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6" data-testid="delivery-details">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-brand">
          <MapPin className="size-5" />
        </span>
        <div>
          <h2 className="font-heading text-lg font-extrabold">Delivery details</h2>
          <p className="mt-1 text-sm text-slate-500">Where should we deliver your order?</p>
        </div>
      </div>
      <div className={cn("mt-5 grid gap-4 sm:grid-cols-2", compact && "gap-3")}>
        {fields.map((field) => (
          <div key={field.key} className={cn("space-y-1.5", field.wide && "sm:col-span-2")}>
            <Label htmlFor={`delivery-${field.key}`}>{field.label}</Label>
            <Input
              id={`delivery-${field.key}`}
              data-testid={`delivery-${field.key}`}
              required={!field.optional}
              minLength={field.key === "full_name" ? 2 : field.key === "line1" || field.key === "city" || field.key === "state" ? 2 : undefined}
              maxLength={field.key === "phone" ? 15 : field.key === "pincode" ? 6 : undefined}
              inputMode={field.key === "phone" || field.key === "pincode" ? "numeric" : undefined}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              value={address[field.key] ?? ""}
              onChange={(event) => {
                const value = field.key === "phone" || field.key === "pincode"
                  ? event.target.value.replace(/\D/g, "")
                  : event.target.value;
                onChange({ ...address, [field.key]: value });
              }}
              className={compact ? "h-10" : "h-11"}
            />
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-500">Your address is kept in this browser session and used to complete checkout.</p>
    </section>
  );
}
