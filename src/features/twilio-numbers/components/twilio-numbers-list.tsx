import {
  Chip,
  FormControlLabel,
  IconButton,
  Paper,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from "@mui/material";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import LoadingIndicator from "../../../app/components/loading-indicator";
import { useEffect, useMemo } from "react";
import {
  changeUserToRelToNumberAct,
  displayRelUserToNumberFormAct,
  getEnableUsersThunk,
  getTwilioNumbersThunk,
  openDeleteTwilioNumberDialogAct,
  openTwilioFormForEditAct,
  releaseTwilioNumberLeaseThunk,
  toggleInternationalNumberThunk,
  toggleTwilioNumberPurposeThunk,
} from "../slice/twilio-numbers.slice"
import { Delete, Edit, LockOpen, Person } from "@mui/icons-material"
import { TwilioNumberType } from "../../../app/models/twilio-number.type";
import { twilioNumbersStrings as s } from "../../../i18n/locales/twilio-numbers.strings";

function filterTwilioNumbers(
  list: TwilioNumberType[],
  filters: { officeId: string; search: string }
): TwilioNumberType[] {
  const { officeId, search } = filters
  if (!officeId && !search.trim()) return list
  const q = search.trim().toLowerCase()
  return list.filter((row) => {
    if (officeId && row.user?.office !== officeId) return false
    if (!q) return true
    const userName = (row.user?.name ?? "").toLowerCase()
    const userEmail = (row.user?.email ?? "").toLowerCase()
    const number = (row.number ?? "").toLowerCase()
    const pnid = (row.PNID ?? "").toLowerCase()
    const friendlyNumber = (row.friendlyNumber ?? "").toLowerCase()
    return (
      userName.includes(q) ||
      userEmail.includes(q) ||
      number.includes(q) ||
      pnid.includes(q) ||
      friendlyNumber.includes(q)
    )
  })
}

export default function TwilioNumbersList() {
  const dispatch = useAppDispatch()
  const { twilioNumbers, loading, twilioListFilter } = useAppSelector((state) => state.twilioNumbers)

  const filteredList = useMemo(
    () => filterTwilioNumbers(twilioNumbers, twilioListFilter),
    [twilioNumbers, twilioListFilter]
  )

  useEffect(() => {
    dispatch(getTwilioNumbersThunk())
    dispatch(getEnableUsersThunk())
  }, [])

  const displayRelUserToNumberForm = () => dispatch(displayRelUserToNumberFormAct(true))

  return (
    <Paper sx={{ padding: 1, marginBottom: 0.5 }}>
      <LoadingIndicator open={loading}/>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell> PNID </TableCell>
              <TableCell> Number </TableCell>
              <TableCell> Number friendly </TableCell>
              <TableCell> User </TableCell>
              <TableCell align="center"> Voice pool </TableCell>
              <TableCell align="center"> International </TableCell>
              <TableCell align="center"> Lease </TableCell>
              <TableCell> Options </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredList.map((twilioNumber) => (
              <TableRow key={`tw_${twilioNumber._id}`}>
                <TableCell> {twilioNumber.PNID} </TableCell>
                <TableCell> {twilioNumber.number} </TableCell>
                <TableCell> {twilioNumber.friendlyNumber} </TableCell>
                <TableCell>
                  {twilioNumber.user?.email ?? "—"}
                  <IconButton
                    size="small"
                    onClick={() => {
                      dispatch(displayRelUserToNumberForm())
                      dispatch(
                        changeUserToRelToNumberAct({
                          userId: twilioNumber.user?._id ?? "",
                          twilioNumber: twilioNumber.number,
                          PNID: twilioNumber.PNID,
                        }),
                      )
                    }}
                    color="secondary"
                    aria-label="Assign user to number"
                  >
                    <Person fontSize="small" />
                  </IconButton>
                </TableCell>
                <TableCell align="center">
                  <Tooltip title="When on, number is in voice-agent pool (onboarding can lease it). Off = staff caller ID only.">
                    <FormControlLabel
                      sx={{ margin: 0 }}
                      control={
                        <Switch
                          size="small"
                          checked={twilioNumber.numberPurpose === "voice_agent"}
                          onChange={() => dispatch(toggleTwilioNumberPurposeThunk(twilioNumber.PNID))}
                          inputProps={{ "aria-label": `Voice pool ${twilioNumber.PNID}` }}
                        />
                      }
                      label=""
                    />
                  </Tooltip>
                </TableCell>
                <TableCell align="center">
                  <Tooltip title="When on, number can make international calls">
                    <FormControlLabel
                      sx={{ margin: 0 }}
                      control={
                        <Switch
                          size="small"
                          checked={twilioNumber.isInternational === true}
                          onChange={() => dispatch(toggleInternationalNumberThunk(twilioNumber.PNID))}
                          inputProps={{ "aria-label": `International ${twilioNumber.PNID}` }}
                        />
                      }
                      label=""
                    />
                  </Tooltip>
                </TableCell>
                <TableCell align="center">
                  {twilioNumber.numberPurpose === "voice_agent" && (
                    twilioNumber.isOccupied === true ? (
                      <Tooltip title={s.releaseTooltip}>
                        <Chip
                          size="small"
                          color="warning"
                          label={s.inUse}
                          icon={<LockOpen fontSize="small" />}
                          onClick={() => dispatch(releaseTwilioNumberLeaseThunk(twilioNumber.PNID))}
                          aria-label={`${s.releaseTooltip} ${twilioNumber.PNID}`}
                        />
                      </Tooltip>
                    ) : (
                      <Chip size="small" variant="outlined" label={s.free} />
                    )
                  )}
                </TableCell>
                <TableCell>
                  <IconButton
                    size="small"
                    onClick={() => dispatch(openTwilioFormForEditAct({
                      PNID: twilioNumber.PNID,
                      number: twilioNumber.number,
                      friendlyNumber: twilioNumber.friendlyNumber
                    }))}
                    color="primary"
                    aria-label="Edit Twilio number"
                  >
                    <Edit fontSize="small" />
                  </IconButton>
                  <Tooltip title={s.deleteTooltip}>
                    <IconButton
                      size="small"
                      onClick={() => dispatch(openDeleteTwilioNumberDialogAct(twilioNumber.PNID))}
                      color="error"
                      aria-label={s.deleteTooltip}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  )
}