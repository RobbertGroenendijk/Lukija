/** Opens the form for editing a text the user added. */
export function EditLink({ id, title }: { id: string; title: string }) {
  return (
    <a className="icon-button" href={`#/edit/${encodeURIComponent(id)}`} aria-label={`Edit "${title}"`} title="Edit">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M4.500 19.500l.9-4.100L15.600 5.200a1.800 1.800 0 0 1 2.600 0l.6.6a1.800 1.800 0 0 1 0 2.600L8.600 18.600ZM13.700 7.100l3.200 3.200"
          fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}
