import { useAppSelector } from "../../../app/hooks"
import LoadingIndicator from "../../../app/components/loading-indicator"
import { RootState } from "../../../app/store"
import { Box, Button, Paper, Stack, Typography } from "@mui/material"
import OfficesTableList from "./components/offices-table-list"
import UsersForOfficeDialog from "./components/users-for-office-modal"
import { Add, AssessmentOutlined } from "@mui/icons-material"
import { useNavigate } from "react-router-dom"

export default function OfficesListView() {
  const loading = useAppSelector((state: RootState) => state.offices.loading)
  const navigate = useNavigate()

  return (
    <>
      <LoadingIndicator open={loading} />
      <UsersForOfficeDialog />
      <Paper
        variant="outlined"
        sx={{
          borderColor: "divider",
          bgcolor: "background.paper",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            alignItems={{ xs: "stretch", sm: "center" }}
            justifyContent="space-between"
          >
            <Typography variant="h6" component="h1" fontWeight={600}>
              Oficinas
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button
                size="small"
                variant="contained"
                onClick={() => navigate("/dashboard/handle-office")}
                endIcon={<Add fontSize="small" />}
                sx={{ cursor: "pointer" }}
              >
                Add Campus
              </Button>
              <Button
                size="small"
                color="secondary"
                variant="outlined"
                onClick={() => navigate("/dashboard/office-levels")}
                endIcon={<AssessmentOutlined fontSize="small" />}
                sx={{ cursor: "pointer" }}
              >
                Niveles oficina
              </Button>
            </Stack>
          </Stack>
        </Box>
        <OfficesTableList />
      </Paper>
    </>
  )
}
