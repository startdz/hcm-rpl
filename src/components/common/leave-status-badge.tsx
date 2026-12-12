import { Badge } from "#/components/ui/badge";
import {
	LEAVE_STATUS_LABEL,
	type LeaveStatus,
} from "#/schemas/schema.leave-request";

const VARIANT: Record<
	LeaveStatus,
	React.ComponentProps<typeof Badge>["variant"]
> = {
	PENDING_MANAGER: "secondary",
	PENDING_HR: "secondary",
	REVISION: "outline",
	REJECTED: "destructive",
	APPROVED: "default",
	CANCELLED: "outline",
};

export function LeaveStatusBadge({ status }: { status: LeaveStatus }) {
	return <Badge variant={VARIANT[status]}>{LEAVE_STATUS_LABEL[status]}</Badge>;
}
