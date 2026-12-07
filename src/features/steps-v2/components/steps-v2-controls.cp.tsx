import { AccountTree, Add } from "@mui/icons-material"
import { Box, Button, Stack } from "@mui/material"

export type StepsV2ControlsCpProps = {
  onAddStep: () => void
  onCreateGroup: () => void
}

export default function StepsV2ControlsCp({
  onAddStep,
  onCreateGroup,
}: StepsV2ControlsCpProps) {
  return (
    <Box sx={{ mb: 2, display: "flex", justifyContent: "flex-end" }}>
      <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
        <Button
          variant="outlined"
          startIcon={<AccountTree />}
          onClick={onCreateGroup}
          sx={{ cursor: "pointer" }}
        >
          Create group
        </Button>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={onAddStep}
          sx={{ cursor: "pointer" }}
        >
          Add Step
        </Button>
      </Stack>
    </Box>
  )
}
