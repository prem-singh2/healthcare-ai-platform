import { RoleGuard } from "@/features/auth/components/role-guard";

export default function NotificationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["PATIENT", "DOCTOR", "ADMIN"]}>
      {children}
    </RoleGuard>
  );
}
