import { Toolbar, IconButton, Typography, styled, Box } from "@mui/material"
import { Link } from "react-router-dom"
import MuiAppBar, { AppBarProps as MuiAppBarProps } from "@mui/material/AppBar"
import MenuIcon from "@mui/icons-material/Menu"
import { useAppSelector } from "../../../app/hooks"
import { RootState } from "../../../app/store"
import AppBarNottifications from "./app-bar-nottifications"
import { getUserLevelDesc } from "../../../utils/user.utils"
import defaultTitle from "../../../assets/quantumlots-title.png"

interface AppBarProps extends MuiAppBarProps {
  open?: boolean
}

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})<AppBarProps>(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  position: "relative",
  backgroundColor: theme.palette.background.paper,
  color: theme.palette.text.primary,
  borderBottom: `1px solid ${theme.palette.divider}`,
  boxShadow: "none",
  backgroundImage: "none",
  "&::before": {
    content: '""',
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: theme.palette.primary.main,
  },
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}))

export default function AppBarComponent({
  open,
  setOpen,
}: {
  open: boolean
  setOpen: (value: boolean) => void
}) {
  const toggleDrawer = () => setOpen(!open)
  const { currentUser } = useAppSelector((state: RootState) => state.login)
  const title = useAppSelector((state: RootState) => state.branding.title)
  const trimmedTitle = title.trim()

  return (
    <AppBar position="relative" open={open}>
      <Toolbar
        sx={{
          pr: "24px",
          minHeight: { xs: 52, sm: 52 },
          pl: { xs: 2, sm: 2.5 },
        }}
      >
        <IconButton
          edge="start"
          color="inherit"
          aria-label="open drawer"
          onClick={toggleDrawer}
          sx={{
            marginRight: "20px",
            cursor: "pointer",
            ...(open && { display: "none" }),
          }}
        >
          <MenuIcon />
        </IconButton>
        <Box
          sx={{
            flexGrow: 1,
            marginLeft: { xs: 5.5, sm: 0 },
            display: "flex",
            alignItems: "center",
            minWidth: 0,
          }}
        >
          {trimmedTitle !== "" ? (
            <Typography component="h1" variant="subtitle1" color="inherit" noWrap fontWeight={600}>
              {trimmedTitle}
            </Typography>
          ) : (
            <Box
              component="img"
              src={defaultTitle}
              alt="QuantumLots"
              sx={{ height: 22, maxWidth: 180, objectFit: "contain" }}
            />
          )}
        </Box>
        <Typography
          component={Link}
          to="/dashboard/users/profile"
          variant="body2"
          sx={{
            color: "text.secondary",
            textDecoration: "none",
            mr: 1,
            transition: "color 200ms ease",
            "&:hover": { color: "primary.main", textDecoration: "none" },
          }}
        >
          {currentUser?.email} | {getUserLevelDesc(currentUser?.level!)}
        </Typography>
        <AppBarNottifications />
      </Toolbar>
    </AppBar>
  )
}
