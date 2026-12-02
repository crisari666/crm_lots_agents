import { useNavigate } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { RootState } from "../../../app/store"
import { Button, Checkbox, FormControlLabel, Grid, IconButton, Paper, Tooltip } from "@mui/material"
import { PersonAddAlt1, Refresh } from "@mui/icons-material"
import {
  changeOnlyEnableUsersAct,
  changeSearchStringAct,
  fetchUsersThunk,
  filterByOfficeChosenAct,
} from "../slice/user-list.slice"
import AppSelector from "../../../app/components/app-select"
import AppTextField from "../../../app/components/app-textfield"
import { useCallback, useEffect } from "react"
import { getOfficesThunk } from "../../offices/offices-list/offices-list.slice"

export default function UserControlsCP() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { currentUser } = useAppSelector((state: RootState) => state.login)
  const { officeIdFilter, onlyEnableUsers } = useAppSelector((state: RootState) => state.users)
  const { offices, gotOffices } = useAppSelector((state: RootState) => state.offices)
  const goToAddUser = () => {
    navigate("/dashboard/handle-user")
  }
  const loadUsers = useCallback(() => {
    dispatch(fetchUsersThunk({ enable: onlyEnableUsers }))
  }, [onlyEnableUsers, dispatch])

  useEffect(() => {
    if (!gotOffices) {
      dispatch(getOfficesThunk())
    }
  }, [dispatch, gotOffices])

  useEffect(() => {
    loadUsers()
  }, [loadUsers, onlyEnableUsers])

  return (
    <>
      {(currentUser!.level === 0 || currentUser!.level === 1) && (
        <Paper
          variant="outlined"
          sx={{
            padding: 1.5,
            marginBottom: 2,
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          <Grid container spacing={1.5} alignItems="center">
            <Grid item>
              <Button
                size="small"
                variant="contained"
                color="primary"
                onClick={goToAddUser}
                endIcon={<PersonAddAlt1 fontSize="small" />}
                sx={{ cursor: "pointer" }}
              >
                Add User
              </Button>
            </Grid>
            <Grid item>
              <Tooltip title="Actualizar">
                <IconButton
                  size="small"
                  color="warning"
                  onClick={loadUsers}
                  aria-label="Actualizar lista"
                  sx={{ cursor: "pointer" }}
                >
                  <Refresh fontSize="small" />
                </IconButton>
              </Tooltip>
            </Grid>
            <Grid item xs={6} md={3}>
              <AppSelector
                options={offices}
                value={officeIdFilter}
                name="office"
                label="Oficina"
                onChange={({ name, val }) => dispatch(filterByOfficeChosenAct(val))}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <AppTextField
                name="search_string"
                label="Buscador"
                onChange={(d) => dispatch(changeSearchStringAct(d.val))}
              />
            </Grid>
            <Grid item md={3} xs={6}>
              <FormControlLabel
                label="Activos"
                labelPlacement="start"
                control={
                  <Checkbox
                    size="small"
                    checked={onlyEnableUsers}
                    onChange={(e, c) => dispatch(changeOnlyEnableUsersAct(c))}
                  />
                }
              />
            </Grid>
          </Grid>
        </Paper>
      )}
    </>
  )
}
