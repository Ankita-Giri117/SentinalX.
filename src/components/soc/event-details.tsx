import { ShieldCheck, TextSearch } from "lucide-react";
import { useRef, type ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatTimestamp, type SecurityEvent } from "@/lib/demo-data";
import { DemoTag, SeverityBadge, StatusBadge } from "./badges";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-3 py-2.5 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

/** Side panel with the full record of one event. Open while `event` is set. */
export function EventDetailsSheet({
  event,
  onClose,
}: {
  event: SecurityEvent | null;
  onClose: () => void;
}) {
  // Keep the last event on screen while the panel slides shut.
  const last = useRef(event);
  if (event) last.current = event;
  const shown = event ?? last.current;

  return (
    <Sheet open={event !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
        {shown ? (
          <>
            <SheetHeader className="pr-6 text-left">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">{shown.id}</span>
                <DemoTag />
              </div>
              <SheetTitle>{shown.type}</SheetTitle>
              <SheetDescription>
                {shown.simulated
                  ? "Fictional event added by the simulation. Not a real security incident."
                  : "Fictional event from the sample set. Not a real security incident."}
              </SheetDescription>
            </SheetHeader>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <SeverityBadge severity={shown.severity} />
              <StatusBadge status={shown.status} />
            </div>

            <dl className="mt-4 divide-y border-y">
              <Field label="Event ID">
                <span className="font-mono text-xs">{shown.id}</span>
              </Field>
              <Field label="Timestamp">
                <span className="font-mono text-xs">{formatTimestamp(shown.timestamp)}</span>
              </Field>
              <Field label="Source IP">
                <span className="font-mono text-xs">{shown.sourceIp}</span>
              </Field>
              <Field label="Event category">{shown.type}</Field>
              <Field label="Severity">
                <SeverityBadge severity={shown.severity} />
              </Field>
              <Field label="Detection status">
                <StatusBadge status={shown.status} />
              </Field>
              <Field label="Account">
                <span className="font-mono text-xs">{shown.account}</span>
              </Field>
              <Field label="Target system">
                <span className="font-mono text-xs">{shown.target}</span>
              </Field>
              <Field label="Origin">{shown.simulated ? "Simulation" : "Sample set"}</Field>
            </dl>

            <section className="mt-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <TextSearch className="size-4 text-primary" aria-hidden />
                Detection explanation
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{shown.explanation}</p>
            </section>

            <section className="mt-5 rounded-lg border bg-muted/40 p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="size-4 text-primary" aria-hidden />
                Recommended defensive action
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{shown.recommendation}</p>
            </section>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
