import {
  Box,
  Button,
  Chip,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from "@mui/material"
import { useMemo } from "react"
import type { CustomerStepV2 } from "../services/customer-steps-v2.service"

export type ListStepCpProps = {
  items: CustomerStepV2[]
  loading: boolean
  onSelectStep: (step: CustomerStepV2) => void
  onEditGroup: (groupName: string) => void
}

type StepGroupSection = {
  readonly key: string
  readonly title: string
  readonly groupName: string | null
  readonly members: CustomerStepV2[]
}

function buildGroupSections(items: CustomerStepV2[]): StepGroupSection[] {
  const byGroup = new Map<string, CustomerStepV2[]>()
  const ungrouped: CustomerStepV2[] = []
  for (const item of items) {
    const groupName = item.group?.trim() ?? ""
    if (groupName === "") {
      ungrouped.push(item)
      continue
    }
    const existing = byGroup.get(groupName)
    if (existing !== undefined) {
      existing.push(item)
    } else {
      byGroup.set(groupName, [item])
    }
  }
  const sortMembers = (members: CustomerStepV2[]): CustomerStepV2[] =>
    [...members].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
  const sections: StepGroupSection[] = Array.from(byGroup.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([groupName, members]) => ({
      key: `group:${groupName}`,
      title: groupName,
      groupName,
      members: sortMembers(members),
    }))
  if (ungrouped.length > 0 || sections.length === 0) {
    sections.push({
      key: "ungrouped",
      title: "Ungrouped",
      groupName: null,
      members: sortMembers(ungrouped),
    })
  }
  return sections
}

function ListStepItem({
  item,
  onClick,
}: {
  item: CustomerStepV2
  onClick: (item: CustomerStepV2) => void
}) {
  return (
    <ListItemButton onClick={() => onClick(item)} divider sx={{ cursor: "pointer" }}>
      <ListItemText
        primary={`${item.order}. ${item.name}`}
        secondary={item.description || "No description"}
      />
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap justifyContent="flex-end">
        {item.color ? (
          <Chip size="small" label={item.color} sx={{ bgcolor: item.color, color: "#fff" }} />
        ) : null}
        {item.isPotentialBuyer ? (
          <Chip size="small" color="info" label="Potential buyer" />
        ) : null}
        {item.metaCapiEvent ? (
          <Chip size="small" color="secondary" label={`Meta: ${item.metaCapiEvent}`} />
        ) : null}
        <Chip
          size="small"
          variant="outlined"
          label={
            item.ventorMineVisibilityDays !== undefined
              ? `${item.ventorMineVisibilityDays}d ventor`
              : "30d ventor"
          }
        />
        <Chip
          size="small"
          color={item.isActive ? "success" : "default"}
          label={item.isActive ? "Active" : "Inactive"}
        />
      </Stack>
    </ListItemButton>
  )
}

export default function ListStepCp({
  items,
  loading,
  onSelectStep,
  onEditGroup,
}: ListStepCpProps) {
  const sections = useMemo(() => buildGroupSections(items), [items])
  if (loading) {
    return <Typography>Loading steps...</Typography>
  }
  if (items.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          No steps yet
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Add a step first, then use Create group to link related steps for filters.
        </Typography>
      </Paper>
    )
  }
  return (
    <Stack spacing={2}>
      {sections.map((section) => (
        <Paper key={section.key} variant="outlined">
          <Box
            sx={{
              px: 2,
              py: 1.25,
              borderBottom: 1,
              borderColor: "divider",
              bgcolor: "grey.50",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Typography variant="subtitle2" fontWeight={600}>
                {section.title}
              </Typography>
              <Chip size="small" label={`${section.members.length}`} />
            </Stack>
            {section.groupName !== null ? (
              <Button
                size="small"
                variant="outlined"
                onClick={() => onEditGroup(section.groupName!)}
                sx={{ cursor: "pointer" }}
              >
                Edit
              </Button>
            ) : null}
          </Box>
          {section.members.length === 0 ? (
            <Box sx={{ px: 2, py: 2 }}>
              <Typography variant="body2" color="text.secondary">
                No steps in this section.
              </Typography>
            </Box>
          ) : (
            <List disablePadding>
              {section.members.map((item) => (
                <ListStepItem key={item.id} item={item} onClick={onSelectStep} />
              ))}
            </List>
          )}
        </Paper>
      ))}
    </Stack>
  )
}
