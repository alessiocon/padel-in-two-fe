import { useState } from "react";
import { CalendarDays, Eye, Info } from "lucide-react";
import { Link } from "react-router";
import { BookingStatus } from "~/client/model/common/Enum/booking.status.dto";
import type { BookingQuickResDto } from "~/client/model/response/booking.quick.res.dto";
import { BookingStatusBadge } from "../budge/booking.status.badge";
import { Button, buttonVariants } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { DataTable, type DataTableColumn } from "../ui/data-table";

interface ManagerBookingsTableProps {
  bookings: BookingQuickResDto[];
  total: number;
  isLoading: boolean;
  month: string;
  onMonthChange: (month: string) => void;
  skip: number;
  take: number;
  onPaginationChange: (skip: number, take: number) => void;
  statusFilter: BookingStatus | "ALL";
  onStatusFilterChange: (status: BookingStatus | "ALL") => void;
  createdByStaffFilter: "ALL" | "YES" | "NO";
  onCreatedByStaffFilterChange: (filter: "ALL" | "YES" | "NO") => void;
}

const STATUS_LABELS: Record<BookingStatus, string> = {
  [BookingStatus.RESERVED]: "Riservato",
  [BookingStatus.PENDING]: "In attesa",
  [BookingStatus.CONFIRMED]: "Confermato",
  [BookingStatus.IN_PROGRESS]: "In corso",
  [BookingStatus.END]: "Concluso",
  [BookingStatus.CANCELLED]: "Annullato",
};

const dateFormatter = new Intl.DateTimeFormat("it-IT", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("it-IT", {
  hour: "2-digit",
  minute: "2-digit",
});

const compareBookingStart = (first: BookingQuickResDto, second: BookingQuickResDto) =>
  new Date(first.startsAt).getTime() - new Date(second.startsAt).getTime();

export function ManagerBookingsTable({
  bookings,
  total,
  isLoading,
  month,
  onMonthChange,
  skip,
  take,
  onPaginationChange,
  statusFilter,
  onStatusFilterChange,
  createdByStaffFilter,
  onCreatedByStaffFilterChange,
}: ManagerBookingsTableProps) {
  const [descriptionDialog, setDescriptionDialog] = useState<{ courtName: string; description: string } | null>(null);
  const columns: DataTableColumn<BookingQuickResDto>[] = [
    {
      id: "date",
      header: "Data",
      meta: { width: "10%", cellClassName: "font-medium" },
      accessorFn: (booking) => {
        const startsAt = new Date(booking.startsAt);
        return new Date(startsAt.getFullYear(), startsAt.getMonth(), startsAt.getDate()).getTime();
      },
      sortFn: "basic",
      cell: ({ row }) => {
        const booking = row.original;
        const startsAt = new Date(booking.startsAt);
        return <span title={dateFormatter.format(startsAt)}>
          {String(startsAt.getDate()).padStart(2, "0")}/{String(startsAt.getMonth() + 1).padStart(2, "0")}/{startsAt.getFullYear()}
        </span>;
      },
    },
    {
      id: "time",
      header: "Ora",
      meta: { width: "10%" },
      cell: ({ row }) => `${timeFormatter.format(new Date(row.original.startsAt))} - ${timeFormatter.format(new Date(row.original.endsAt))}`,
      accessorFn: (booking) => {
        const startsAt = new Date(booking.startsAt);
        return startsAt.getHours() * 60 + startsAt.getMinutes();
      },
      sortFn: "basic",
    },
    { id: "court", header: "Campo", accessorKey: "courtName", enableSorting: false, meta: { width: "10%" } },
    {
      id: "players",
      header: "Player",
      enableSorting: false,
      meta: { width: "8%", headerClassName: "text-center", cellClassName: "text-center font-semibold tabular-nums" },
      cell: ({ row }) => {
        const booking = row.original;
        return booking.status === BookingStatus.RESERVED ? "-" : (
          <span className={booking.nPlayer === booking.courtSize ? "text-primary" : "text-secondary"}>
            {booking.nPlayer}/{booking.courtSize}
          </span>
        );
      },
    },
    {
      id: "description",
      header: "Descrizione",
      enableSorting: false,
      meta: { width: "30%" },
      cell: ({ row }) => {
        const booking = row.original;
        return (
        <div className="flex min-w-0 items-center gap-1">
          <span className="min-w-0 flex-1 truncate" title={booking.description}>{booking.description || "-"}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="shrink-0 hover:bg-primary text-primary-foreground"
            aria-label={`Mostra descrizione per ${booking.courtName}`}
            title="Mostra descrizione completa"
            onClick={() => setDescriptionDialog({ courtName: booking.courtName, description: booking.description })}
          >
            <Info aria-hidden="true" />
          </Button>
        </div>
        );
      },
    },
    { id: "status", header: "Stato", enableSorting: false, meta: { width: "14%" }, cell: ({ row }) => <BookingStatusBadge status={row.original.status} /> },
    { id: "price", header: "Prezzo", enableSorting: false, meta: { width: "10%" }, cell: ({ row }) => `${row.original.price.toFixed(2)}\u20ac` },
    {
      id: "actions",
      header: "Azioni",
      enableSorting: false,
      meta: { width: "8%", headerClassName: "text-center", cellClassName: "text-center" },
      cell: ({ row }) => {
        const booking = row.original;
        return (
        <Link
          to={`/booking/${booking.id}`}
          className={" hover:bg-primary text-primary-foreground " + buttonVariants({ variant: "ghost", size: "icon-sm" })}
          aria-label={`Apri prenotazione del ${dateFormatter.format(new Date(booking.startsAt))}`}
        >
          <Eye aria-hidden="true" />
        </Link>
        );
      },
    },
  ];

  return (
    <>
      <DataTable
        data={bookings}
        columns={columns}
        getRowKey={(booking) => booking.id}
        isLoading={isLoading}
        loadingMessage="Caricamento prenotazioni..."
        emptyMessage="Nessuna prenotazione trovata per il mese selezionato."
        tableClassName="min-w-[900px]"
        fallbackCompare={compareBookingStart}
        pagination={{ total, skip, take, onChange: onPaginationChange, pageSizes: [10, 25, 50] }}
        toolbar={<>
          <label className="grid gap-1 text-xs font-medium text-muted-foreground">
            Mese
            <span className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
              <input
                type="month"
                value={month}
                onChange={(event) => onMonthChange(event.target.value)}
                className="h-10 w-full border border-foreground bg-card pl-9 pr-3 text-sm text-foreground outline-none focus:border-ring focus:ring-2 focus:ring-ring/30 sm:w-auto"
              />
            </span>
          </label>
          <label className="grid gap-1 text-xs font-medium text-muted-foreground">
            Stato
            <select
              value={statusFilter}
              onChange={(event) => onStatusFilterChange(event.target.value as BookingStatus | "ALL")}
              className="h-10 min-w-40 border border-foreground bg-card px-3 text-sm text-foreground outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
              aria-label="Filtra prenotazioni per stato"
            >
              <option value="ALL" className="bg-card text-foreground">Tutti gli stati</option>
              {Object.values(BookingStatus).map((status) => (
                <option key={status} value={status} className="bg-card text-foreground">
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-xs font-medium text-muted-foreground">
            Prenotazione da:
            <select
              value={createdByStaffFilter}
              onChange={(event) => onCreatedByStaffFilterChange(event.target.value as "ALL" | "YES" | "NO")}
              className="h-10 min-w-40 border border-foreground bg-card px-3 text-sm text-foreground outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
              aria-label="Filtra per prenotazioni create dallo staff"
            >
              <option value="ALL" className="bg-card text-foreground">Tutti</option>
              <option value="YES" className="bg-card text-foreground">Staff</option>
              <option value="NO" className="bg-card text-foreground">Giocatore</option>
            </select>
          </label>
        </>}
      />

      <Dialog
        open={descriptionDialog !== null}
        onOpenChange={(open) => { if (!open) setDescriptionDialog(null); }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader className="pr-10">
            <DialogTitle>Descrizione prenotazione</DialogTitle>
            <DialogDescription>{descriptionDialog?.courtName}</DialogDescription>
          </DialogHeader>
          <p className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap break-words text-foreground">
            {descriptionDialog?.description || "Nessuna descrizione disponibile."}
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
