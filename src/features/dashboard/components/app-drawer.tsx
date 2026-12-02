import {
  Box,
  IconButton,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  styled,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import List from "@mui/material/List"
import Divider from "@mui/material/Divider"
import MuiDrawer from "@mui/material/Drawer"
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft"
import { MenuItems } from "./menu-items"
import { ChevronRight, Logout } from "@mui/icons-material"
import { Link } from "react-router-dom"
import { useAppSelector } from "../../../app/hooks"
import { RootState } from "../../../app/store"
import defaultIcon from "../../../assets/quantumlots-icon.png"
import defaultTitle from "../../../assets/quantumlots-title.png"

const drawerWidth: number = 240

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  "& .MuiDrawer-paper": {
    position: "relative",
    whiteSpace: "nowrap",
    overflowX: "hidden",
    width: drawerWidth,
    height: "auto",
    minHeight: "100%",
    alignSelf: "stretch",
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
    boxSizing: "border-box",
    ...(!open && {
      overflowX: "hidden",
      transition: theme.transitions.create("width", {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
      }),
      width: theme.spacing(7),
      [theme.breakpoints.up("sm")]: {
        width: theme.spacing(8),
      },
    }),
  },
}))

type AppDrawerProps = {
  readonly open: boolean
  readonly setOpen: (value: boolean) => void
}

/**
 * Side navigation; owns brand icon + wordmark (single chrome source).
 */
export default function AppDrawer({ open, setOpen }: AppDrawerProps) {
  const { title, logoDataUrl } = useAppSelector((state: RootState) => state.branding)
  const toggleDrawer = () => {
    setOpen(!open)
  }
  const theme = useTheme()
  const isSm = useMediaQuery(theme.breakpoints.down("sm"))
  const logoSrc = logoDataUrl ?? defaultIcon
  const trimmedTitle = title.trim()

  return (
    <Drawer
      variant="permanent"
      open={open}
      sx={{
        position: { xs: "absolute", sm: "relative", md: "relative" },
        zIndex: 20,
        overflowX: "hidder",
        height: "auto",
        alignSelf: "stretch",
        "& .MuiDrawer-paper": {
          height: "auto",
          minHeight: "100%",
        },
      }}
    >
      <Toolbar
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          position: "relative",
          px: [1],
          borderBottom: (t) => `1px solid ${t.palette.divider}`,
        }}
      >
        <Box
          component="img"
          src={logoSrc}
          className="logo-drawer"
          alt="QuantumLots"
          onClick={toggleDrawer}
          sx={{ cursor: "pointer" }}
        />
        {open && (
          <Box sx={{ marginLeft: 8, minWidth: 0, pr: 3 }}>
            {trimmedTitle !== "" ? (
              <Typography variant="h6" noWrap>
                {trimmedTitle}
              </Typography>
            ) : (
              <Box
                component="img"
                src={defaultTitle}
                alt="QuantumLots"
                sx={{ height: 26, maxWidth: 140, objectFit: "contain", display: "block" }}
              />
            )}
          </Box>
        )}
        <IconButton
          onClick={toggleDrawer}
          sx={{ position: "absolute", right: -5, padding: 0, margin: 0, cursor: "pointer" }}
        >
          {open ? <ChevronLeftIcon /> : <ChevronRight />}
        </IconButton>
      </Toolbar>
      <Divider />
      <List
        component="nav"
        sx={{
          position: { xs: "relative", sm: "relative" },
          zIndex: 100,
          display: { xs: open ? "block" : "none", sm: "block" },
          py: 1,
        }}
      >
        <MenuItems onClick={() => (isSm ? setOpen(false) : null)} />
        <Divider sx={{ my: 1 }} />
        <Link to={"/logout"}>
          <ListItemButton>
            <ListItemIcon>
              <Logout />
            </ListItemIcon>
            <ListItemText primary={"Salir"} />
          </ListItemButton>
        </Link>
      </List>
    </Drawer>
  )
}
