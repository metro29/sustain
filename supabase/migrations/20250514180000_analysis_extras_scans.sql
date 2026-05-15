-- Analysis extras on wardrobe; scored scan history for timeline
ALTER TABLE public.wardrobe_items
  ADD COLUMN IF NOT EXISTS analysis_extras jsonb;

ALTER TABLE public.scanned_items
  ADD COLUMN IF NOT EXISTS sustainability_score integer,
  ADD COLUMN IF NOT EXISTS analysis_snapshot jsonb;

COMMENT ON COLUMN public.wardrobe_items.analysis_extras IS 'Full AnalyzeResult-style JSON for insights UI';
COMMENT ON COLUMN public.scanned_items.analysis_snapshot IS 'Snapshot of analysis payload after successful scan';
