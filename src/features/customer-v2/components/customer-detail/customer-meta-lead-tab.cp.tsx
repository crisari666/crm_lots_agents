import { useEffect } from "react"
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../../app/hooks"
import { customerMetaLeadStrings as s } from "../../../../i18n/locales/customer-meta-lead.strings"
import {
  fetchCustomerMetaLeadMappedFieldsThunk,
  retrieveCustomerMetaLeadThunk,
} from "../../redux/customer-meta-lead.slice"

export default function CustomerMetaLeadTabCP({ customerId }: { customerId: string }) {
  const dispatch = useAppDispatch()
  const loading = useAppSelector((s) => s.customerMetaLead.detailLoading)
  const retrieveLoading = useAppSelector((s) => s.customerMetaLead.retrieveLoading)
  const error = useAppSelector((s) => s.customerMetaLead.detailError)
  const retrieveError = useAppSelector((s) => s.customerMetaLead.retrieveError)
  const detail = useAppSelector((s) => s.customerMetaLead.detailByCustomerId[customerId])
  const items = detail?.items ?? []
  const canRetrieve = detail?.canRetrieve === true
  const hasSummary =
    Boolean(detail?.formName) || Boolean(detail?.campaignName) || Boolean(detail?.adName)

  useEffect(() => {
    if (customerId.trim() === "") {
      return
    }
    void dispatch(fetchCustomerMetaLeadMappedFieldsThunk(customerId))
  }, [customerId, dispatch])

  const handleRetrieve = (): void => {
    if (customerId.trim() === "" || retrieveLoading) {
      return
    }
    void dispatch(retrieveCustomerMetaLeadThunk(customerId))
  }

  if (loading && detail == null) {
    return (
      <Box display="flex" justifyContent="center" py={3}>
        <CircularProgress size={24} />
      </Box>
    )
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>
  }

  return (
    <Stack spacing={1.5}>
      {hasSummary ? (
        <Stack spacing={0.25}>
          {detail?.formName ? (
            <Typography variant="body2">
              {s.form}: {detail.formName}
            </Typography>
          ) : null}
          {detail?.campaignName ? (
            <Typography variant="body2">
              {s.campaign}: {detail.campaignName}
            </Typography>
          ) : null}
          {detail?.adName ? (
            <Typography variant="body2" color="text.secondary">
              {s.ad}: {detail.adName}
            </Typography>
          ) : null}
        </Stack>
      ) : null}
      {canRetrieve ? (
        <Box>
          <Button
            variant="outlined"
            size="small"
            onClick={handleRetrieve}
            disabled={retrieveLoading}
            sx={{ cursor: retrieveLoading ? "default" : "pointer", textTransform: "none" }}
          >
            {retrieveLoading ? s.retrieving : s.retrieve}
          </Button>
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary">
          {s.cannotQuery}
        </Typography>
      )}
      {retrieveError ? <Alert severity="error">{retrieveError}</Alert> : null}
      {items.length > 0 ? (
        <List dense disablePadding>
          {items.map((row) => (
            <ListItem key={row.label} divider>
              <ListItemText primary={row.label} secondary={row.value} />
            </ListItem>
          ))}
        </List>
      ) : (
        <Typography variant="body2" color="text.secondary">
          {s.empty}
        </Typography>
      )}
    </Stack>
  )
}
