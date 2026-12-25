const STAGE_LOT_QUERY_REGEX = /^(\d+)\s*[:\-–_]\s*(.+)$/

export function matchesLotSearch(params: {
  lotNumber: string
  stageKey?: string
  query: string
}): boolean {
  const query = params.query.trim().toLowerCase()
  if (!query) return true
  const lotNumber = params.lotNumber.trim().toLowerCase()
  if (lotNumber.includes(query)) return true
  const stageLotMatch = query.match(STAGE_LOT_QUERY_REGEX)
  if (!stageLotMatch) return false
  const queryStage = stageLotMatch[1]
  const queryLot = stageLotMatch[2].trim()
  const lotStage = (params.stageKey || "").trim()
  const isStageCompatible =
    !lotStage || lotStage === "default" || lotStage === queryStage
  return isStageCompatible && lotNumber.includes(queryLot)
}
