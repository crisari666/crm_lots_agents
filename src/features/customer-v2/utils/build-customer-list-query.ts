import type { CustomerStepV2 } from "../../steps-v2/services/customer-steps-v2.service"
import type { ListCustomersAdminParams } from "../services/customers-ms.service"
import type { FilterFormState } from "../types/filter-form.types"

export type BuildListQueryOptions = {
  /** When true, omit step filters (e.g. step distribution / summary under other filters). */
  excludeStepFilter?: boolean
  /** Office/team user ids for `assignedToIn` when no single assignee is selected. */
  scopeUserIds?: string[]
  /** Catalog used to expand `customerStepGroup` into child step ids. */
  steps?: CustomerStepV2[]
}

function resolveStepFilterParams(
  applied: FilterFormState,
  steps: CustomerStepV2[]
): Pick<ListCustomersAdminParams, "customerStepId" | "customerStepIds"> {
  const stepId = applied.customerStepId.trim()
  if (stepId !== "") {
    return { customerStepId: stepId }
  }
  const group = applied.customerStepGroup.trim()
  if (group === "") {
    return {}
  }
  const groupStepIds = steps
    .filter((step) => (step.group?.trim() ?? "") === group)
    .map((step) => step.id)
  if (groupStepIds.length === 0) {
    return {}
  }
  return { customerStepIds: groupStepIds }
}

export function buildCustomerListQueryParams(
  applied: FilterFormState,
  options?: BuildListQueryOptions
): Omit<ListCustomersAdminParams, "limit" | "skip"> {
  const search = applied.search.trim()
  const steps = options?.steps ?? []
  const stepParams =
    options?.excludeStepFilter === true
      ? {}
      : resolveStepFilterParams(applied, steps)
  const scopeUserIds = options?.scopeUserIds ?? []
  const hasAssignedTo = applied.assignedTo.trim() !== ""
  const assigneeFilter = hasAssignedTo
    ? { assignedTo: applied.assignedTo }
    : scopeUserIds.length > 0
      ? { assignedToIn: scopeUserIds }
      : applied.unassignedOnly
        ? { unassignedOnly: true }
        : {}
  return {
    ...(applied.excludeFecha ? { omitDateRange: true } : {}),
    ...(!applied.excludeFecha && applied.createdFrom
      ? { createdFrom: applied.createdFrom.clone().startOf("day").toISOString() }
      : {}),
    ...(!applied.excludeFecha && applied.createdTo
      ? { createdTo: applied.createdTo.clone().endOf("day").toISOString() }
      : {}),
    ...assigneeFilter,
    ...(applied.enabledOnly ? { enabled: true } : {}),
    ...(applied.referralOnly ? { isReferral: true } : {}),
    ...(search ? { search } : {}),
    ...stepParams,
    ...(applied.createdBy.trim() ? { createdBy: applied.createdBy.trim() } : {}),
    ...(applied.projectId.trim() ? { projectId: applied.projectId.trim() } : {}),
  }
}
