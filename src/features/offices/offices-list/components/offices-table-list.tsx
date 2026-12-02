import { Edit, ListAlt, Visibility } from "@mui/icons-material"
import {
  Box,
  IconButton,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material"
import { useEffect, useMemo, useState } from "react"
import { useAppDispatch, useAppSelector } from "../../../../app/hooks"
import {
  enableOfficeThunk,
  getOfficesThunk,
  usersForOfficeThunk,
  updateOfficeRentThunk,
} from "../offices-list.slice"
import { OfficeInterface } from "../../../../app/models/office.inteface"
import { RootState } from "../../../../app/store"
import { useNavigate } from "react-router-dom"
import { convertNumberToTime } from "../../../../utils/date.utils"
import EditableRentTd from "./editable-rent-td"

const headerCellSx = {
  whiteSpace: "nowrap" as const,
  color: "text.secondary",
  fontWeight: 600,
  bgcolor: "background.paper",
}

export default function OfficesTableList() {
  const dispatch = useAppDispatch()
  const offices = useAppSelector((state: RootState) => state.offices.offices)
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    dispatch(getOfficesThunk())
  }, [dispatch])

  const handleRentChange = (rent: number, officeId: string) => {
    dispatch(updateOfficeRentThunk({ officeId, rent }))
  }

  const filteredOffices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (query === "") {
      return offices
    }
    return offices.filter((office) => office.name?.toLowerCase().includes(query))
  }, [offices, searchQuery])

  return (
    <Box>
      <Box sx={{ px: 2, py: 1.5 }}>
        <TextField
          size="small"
          fullWidth
          label="Buscar oficina"
          placeholder="Nombre…"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          sx={{ maxWidth: 320 }}
        />
      </Box>
      <TableContainer sx={{ maxHeight: "calc(100vh - 260px)" }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={headerCellSx}>Title</TableCell>
              <TableCell sx={headerCellSx}>Apertura</TableCell>
              <TableCell align="right" sx={headerCellSx}>
                Rent
              </TableCell>
              <TableCell sx={headerCellSx}>Enable</TableCell>
              <TableCell align="center" sx={headerCellSx}>
                Editar
              </TableCell>
              <TableCell align="center" sx={headerCellSx}>
                Users
              </TableCell>
              <TableCell align="center" sx={headerCellSx}>
                Ver
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredOffices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                    {searchQuery.trim() !== ""
                      ? "No hay oficinas que coincidan con la búsqueda."
                      : "No hay oficinas registradas."}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredOffices.map((el: OfficeInterface) => (
                <TableRow key={`officeList${el._id}`} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500} noWrap>
                      {el.name}
                    </Typography>
                  </TableCell>
                  <TableCell>{convertNumberToTime(el.timeOpen!)}</TableCell>
                  <EditableRentTd
                    value={el.rent || 0}
                    officeId={el._id!}
                    onRentChange={handleRentChange}
                  />
                  <TableCell>
                    <Switch
                      size="small"
                      checked={el.enable}
                      onChange={(e, checked) =>
                        dispatch(enableOfficeThunk({ enable: checked, officeId: el._id! }))
                      }
                      inputProps={{ "aria-label": `Habilitar ${el.name}` }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Editar oficina">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => navigate("/dashboard/handle-office/" + el._id)}
                        aria-label="Editar oficina"
                        sx={{ cursor: "pointer" }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Usuarios de la oficina">
                      <IconButton
                        size="small"
                        color="secondary"
                        onClick={() => dispatch(usersForOfficeThunk({ officeId: el._id! }))}
                        aria-label="Ver usuarios"
                        sx={{ cursor: "pointer" }}
                      >
                        <ListAlt fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Ver dashboard">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/dashboard/office-dashboard/${el._id}`)}
                        aria-label="Ver dashboard"
                        sx={{ cursor: "pointer" }}
                      >
                        <Visibility fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}
