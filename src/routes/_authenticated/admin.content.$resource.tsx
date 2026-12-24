import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager } from "@/components/admin/resource-manager";
import { canEditContent, RequireAccess, useStaff } from "@/components/admin/staff-context";
import { getResource } from "@/lib/admin-resources";

export const Route = createFileRoute("/_authenticated/admin/content/$resource")({
  component: ContentPage,
});

function ContentPage() {
  const { resource: key } = Route.useParams();
  const { roles } = useStaff();
  const resource = getResource(key);
  if (!resource) {
    return <p className="py-20 text-center text-muted-foreground">This section does not exist.</p>;
  }
  return (
    <RequireAccess allowed={canEditContent(roles)}>
      <ResourceManager key={resource.key} resource={resource} />
    </RequireAccess>
  );
}
