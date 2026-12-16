import type UserInterface from "../../../app/models/user-interface"

/**
 * Assignee picker pool: physical ventors and advance-leads users.
 * Keeps the current assignee when they fall outside that set.
 */
export function leadAssigneePickerUsers(
  users: readonly UserInterface[],
  assignedTo?: string
): UserInterface[] {
  const currentId = assignedTo?.trim() ?? ""
  return users.filter((user) => {
    if (!user._id) {
      return false
    }
    if (user.physical === true || user.assignAdvanceLeads === true) {
      return true
    }
    return currentId !== "" && user._id === currentId
  })
}
