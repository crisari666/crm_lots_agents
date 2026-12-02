/* eslint-disable react-hooks/exhaustive-deps */
import {
  ArrowDownward,
  Edit,
  HistoryToggleOff,
  Link as LinkIcon,
  Logout,
  PeopleOutline,
  Person,
  RoomPreferences,
} from "@mui/icons-material"
import {
  Button,
  ButtonGroup,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../app/hooks"
import { RootState } from "../../../app/store"
import { useEffect } from "react"
import {
  displayUserRankedFormAct,
  fetchUsersThunk,
  logoutUserMobileThunk,
  setDialogSetUserLinkAct,
  setLeadsForOfficeFromUsersAct,
  setModalChangeOfficeStateAct,
  updateInputUserRankedFormAct,
} from "../slice/user-list.slice"
import { Link, useNavigate } from "react-router-dom"
import UserInterface, { OfficeDataNameI } from "../../../app/models/user-interface"
import ModalUpdateOffice from "./modal-update-office"
import LoadingIndicator from "../../../app/components/loading-indicator"
import { getUserLevelDesc } from "../../../utils/user.utils"
import { dateUTCToFriendly } from "../../../utils/date.utils"
import { setUserIdSessionsLogAct } from "../../user-sessions-logs/slice/user-sessions.slice"
import UserSessionsDialog from "../../user-sessions-logs/user-sessions-dialog"
import TableResumeUsers from "./table-resume-users"
import DialogSetUserLink from "./dialog-set-user-link"

const headerCellSx = {
  whiteSpace: "nowrap" as const,
  color: "text.secondary",
  fontWeight: 600,
  bgcolor: "background.paper",
}

export default function UsersListTable() {
  const { users, gotUsers, loading, onlyEnableUsers } = useAppSelector(
    (state: RootState) => state.users,
  )
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { currentUser } = useAppSelector((state: RootState) => state.login)
  const canShowNameAndEdit = (currentUser?.level ?? 99) <= 1
  const canShowRank = currentUser?.level === 0
  const canShowLinkAndLogout = (currentUser?.level ?? 99) < 3

  /** Only root can edit another root; non-root cannot edit root. */
  const canEditUser = (user: UserInterface) =>
    !user.root || (user.root && currentUser?.root === true)

  useEffect(() => {
    if (users.length === 0 && gotUsers === false) {
      const t = window.setTimeout(() => {
        dispatch(fetchUsersThunk({ enable: onlyEnableUsers }))
      }, 1000)
      return () => window.clearTimeout(t)
    }
  }, [users, gotUsers, onlyEnableUsers, dispatch])

  const goToUserList = (userId: string) => navigate(`/dashboard/offices-list/${userId}`)

  const changeUsesOffice = (user: UserInterface) => {
    const officeId = user.office ? (user.office as OfficeDataNameI)._id : ""
    dispatch(
      setModalChangeOfficeStateAct({
        office: officeId,
        userId: user._id!,
        userName: user.name,
        newOffice: officeId,
        lead: user.lead ?? "",
      }),
    )
    if (officeId) dispatch(setLeadsForOfficeFromUsersAct(officeId))
  }

  return (
    <>
      <LoadingIndicator open={loading} />
      <DialogSetUserLink />
      <ModalUpdateOffice />
      <UserSessionsDialog />
      <TableResumeUsers />
      <Paper
        variant="outlined"
        sx={{
          borderColor: "divider",
          bgcolor: "background.paper",
          overflow: "hidden",
        }}
      >
        <TableContainer sx={{ maxHeight: "calc(100vh - 220px)" }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={headerCellSx}>Estado</TableCell>
                <TableCell sx={headerCellSx}>Level</TableCell>
                <TableCell sx={headerCellSx}>User</TableCell>
                {canShowNameAndEdit && <TableCell sx={headerCellSx}>Name</TableCell>}
                <TableCell sx={headerCellSx}>Job</TableCell>
                <TableCell align="center" sx={headerCellSx}>
                  Office
                </TableCell>
                <TableCell align="center" sx={headerCellSx}>
                  Lead
                </TableCell>
                {canShowNameAndEdit && (
                  <TableCell align="center" sx={headerCellSx}>
                    Editar
                  </TableCell>
                )}
                <TableCell align="center" sx={headerCellSx}>
                  Sesiones
                </TableCell>
                {canShowRank && (
                  <TableCell align="center" sx={headerCellSx}>
                    Rango
                  </TableCell>
                )}
                {canShowLinkAndLogout && (
                  <TableCell align="center" sx={headerCellSx}>
                    Link
                  </TableCell>
                )}
                {canShowLinkAndLogout && (
                  <TableCell align="center" sx={headerCellSx}>
                    Logout
                  </TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((el) => (
                <TableRow key={"user" + el._id} hover sx={{ cursor: "default" }}>
                  <TableCell>
                    <Tooltip
                      title={
                        el.lastConnection
                          ? dateUTCToFriendly(el.lastConnection)
                          : el.connected
                            ? "Online"
                            : "Offline"
                      }
                    >
                      <Person
                        fontSize="small"
                        color={el.connected ? "success" : "disabled"}
                        aria-label={el.connected ? "Online" : "Offline"}
                      />
                    </Tooltip>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" noWrap>
                      {getUserLevelDesc(el.level!)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" noWrap>
                      {el.email}
                    </Typography>
                  </TableCell>
                  {canShowNameAndEdit && (
                    <TableCell>
                      <Typography variant="body2" noWrap>
                        {el.name}
                      </Typography>
                    </TableCell>
                  )}
                  <TableCell sx={{ whiteSpace: "nowrap" }}>{el.lastName}</TableCell>
                  <TableCell align="center">
                    <ButtonGroup size="small">
                      {el.office && (
                        <Button size="small" disabled variant="outlined">
                          {(el.office! as OfficeDataNameI).name}
                        </Button>
                      )}
                      {canShowNameAndEdit && (
                        <IconButton
                          size="small"
                          color="warning"
                          onClick={() => changeUsesOffice(el)}
                          aria-label="Cambiar oficina"
                          sx={{ cursor: "pointer" }}
                        >
                          <RoomPreferences fontSize="small" />
                        </IconButton>
                      )}
                    </ButtonGroup>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {(el.lead as { name?: string } | undefined)?.name}
                    </Typography>
                  </TableCell>
                  {canShowNameAndEdit && (
                    <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                      {el.level === 2 && (
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => goToUserList(el._id!)}
                          aria-label="Ver usuarios de oficina"
                          sx={{ cursor: "pointer" }}
                        >
                          <PeopleOutline fontSize="small" />
                        </IconButton>
                      )}
                      {canEditUser(el) ? (
                        <IconButton
                          component={Link}
                          to={`/dashboard/handle-user/${el._id!}`}
                          size="small"
                          color="primary"
                          aria-label="Editar usuario"
                          sx={{ cursor: "pointer" }}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      ) : (
                        <Tooltip title="Solo un usuario root puede editar a otro usuario root">
                          <span>
                            <IconButton size="small" disabled aria-label="Editar bloqueado">
                              <Edit fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      )}
                    </TableCell>
                  )}
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      color="secondary"
                      onClick={() => dispatch(setUserIdSessionsLogAct(el._id!))}
                      aria-label="Ver sesiones"
                      sx={{ cursor: "pointer" }}
                    >
                      <HistoryToggleOff fontSize="small" />
                    </IconButton>
                  </TableCell>
                  {canShowRank && (
                    <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                      <ButtonGroup size="small">
                        <Button size="small" color="success" variant="outlined">
                          {el.rank?.title ?? "-"}
                        </Button>
                        <IconButton
                          size="small"
                          onClick={() => {
                            dispatch(displayUserRankedFormAct(true))
                            dispatch(
                              updateInputUserRankedFormAct({ name: "userId", val: el._id! }),
                            )
                            dispatch(
                              updateInputUserRankedFormAct({ name: "userName", val: el.email }),
                            )
                            dispatch(
                              updateInputUserRankedFormAct({
                                name: "officeLevel",
                                val: el.rank?._id ?? "",
                              }),
                            )
                          }}
                          aria-label="Cambiar rango"
                          sx={{ cursor: "pointer" }}
                        >
                          <ArrowDownward fontSize="small" />
                        </IconButton>
                      </ButtonGroup>
                    </TableCell>
                  )}
                  {canShowLinkAndLogout && (
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        color="secondary"
                        onClick={() =>
                          dispatch(
                            setDialogSetUserLinkAct({
                              link: el.link,
                              name: el.name,
                              userId: el._id!,
                            }),
                          )
                        }
                        aria-label="Link de usuario"
                        sx={{ cursor: "pointer" }}
                      >
                        <LinkIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  )}
                  {canShowLinkAndLogout && (
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => dispatch(logoutUserMobileThunk(el._id!))}
                        aria-label="Cerrar sesión móvil"
                        sx={{ cursor: "pointer" }}
                      >
                        <Logout fontSize="small" />
                      </IconButton>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </>
  )
}
