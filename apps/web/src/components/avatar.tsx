const colors = [
  "from-teal-400 to-cyan-600",
  "from-indigo-400 to-violet-600",
  "from-rose-400 to-pink-600",
  "from-amber-400 to-orange-600",
  "from-sky-400 to-blue-600",
  "from-emerald-400 to-teal-600",
];

export function Avatar({
  firstName,
  lastName,
  className = "h-12 w-12",
}: {
  firstName: string;
  lastName: string;
  className?: string;
}) {
  // The same name always gets the same colour.
  const sum = [...`${firstName}${lastName}`].reduce(
    (total, letter) => total + letter.charCodeAt(0),
    0,
  );

  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br font-semibold text-white shadow-md ${colors[sum % colors.length]} ${className}`}
    >
      {firstName.charAt(0)}
      {lastName.charAt(0)}
    </span>
  );
}
