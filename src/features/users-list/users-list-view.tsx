/* eslint-disable react-hooks/exhaustive-deps */
import { useNavigate } from "react-router-dom"
import { CheckUserAllowedComponent } from "../../app/components/check-user-allowed-component"
import UsersListTable from "./components/users-list-table"
import { Box } from "@mui/material"
import UserControlsCP from "./components/users-controls.cp"
import FornUserRank from "./components/form-user-rank"

export default function UsersListView() {
  const navigate = useNavigate()
  const notAllowed = (allowed: boolean) => {
    if (!allowed) {
      navigate("/dashboard")
    }
  }

  return (
    <CheckUserAllowedComponent checkIfAdmin={false} onCheckPermission={notAllowed}>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 0 }}>
        <UserControlsCP />
        <UsersListTable />
        <FornUserRank />
      </Box>
    </CheckUserAllowedComponent>
  )
}
