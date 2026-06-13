type ClientsListProps = {
  clients: string[];
};

export function ClientsList({ clients }: ClientsListProps) {
  return (
    <ul className="mt-4 columns-2 sm:columns-3 gap-4 space-y-2">
      {clients.map((client) => (
        <li
          key={client}
          className="font-body text-base text-text-muted break-inside-avoid"
        >
          {client}
        </li>
      ))}
    </ul>
  );
}
